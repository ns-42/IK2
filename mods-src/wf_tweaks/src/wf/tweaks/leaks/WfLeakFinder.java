package wf.tweaks.leaks;

import java.lang.invoke.MethodHandles;
import java.lang.invoke.VarHandle;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.IdentityHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import net.minecraft.server.MinecraftServer;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.chunk.ChunkAccess;
import net.minecraft.world.level.chunk.LevelChunk;
import net.neoforged.fml.loading.FMLEnvironment;
import net.neoforged.fml.loading.FMLPaths;
import net.neoforged.neoforge.server.ServerLifecycleHooks;
import wf.tweaks.perf.WfPerf;

/**
 * Test tool, runs only when asked for by {@code leaks=NAME} in config/wf_perf.properties: looks for static fields of
 * any mod that still lead to a world, server, entity or connection that is no longer the current one, and writes
 * the list to logs/wf_leaks_NAME.txt. That is how "leaving and joining again keeps the old world in memory" is
 * traced to the field that holds it. It walks from every static field outwards, nearest first, up to a fixed number
 * of objects, and does not walk into worlds (old or current).
 */
public final class WfLeakFinder {
    private static final int MAX = 36_000_000;
    private static final long MAX_NANOS = 240_000_000_000L;
    private static final String[] NO_WALK = {
        "java.lang.reflect.", "java.lang.invoke.MethodType", "java.lang.invoke.MemberName", "java.lang.Module", "java.lang.ThreadGroup",
        "java.security.", "java.util.regex.", "java.math.", "java.time.", "java.util.UUID", "java.io.File", "java.net.", "java.util.zip.",
        "java.util.jar.", "java.text.", "java.awt.", "jdk.jfr.", "jdk.internal.misc.", "jdk.internal.loader.", "jdk.internal.module.",
        "jdk.internal.reflect.", "jdk.internal.math.", "jdk.internal.icu.", "jdk.internal.perf.", "jdk.internal.event.", "jdk.xml.",
        "sun.security.", "sun.util.", "sun.reflect.", "sun.invoke.", "sun.awt.", "sun.java2d.", "sun.font.", "sun.net.",
        "com.google.gson.", "net.minecraft.nbt.", "org.joml.", "com.mojang.math.", "net.minecraft.world.phys.Vec",
        "net.minecraft.world.phys.AABB", "net.minecraft.core.BlockPos", "net.minecraft.core.Vec3i",
        "net.minecraft.resources.ResourceLocation", "net.minecraft.resources.ResourceKey",
        "net.minecraft.world.level.block.state.BlockState", "net.minecraft.world.level.material.FluidState",
        "net.minecraft.world.item.ItemStack", "net.minecraft.client.renderer.block.model.", "net.minecraft.client.resources.model.",
        "net.minecraft.client.renderer.texture.", "com.mojang.blaze3d.", "cpw.mods.", "net.neoforged.fml.loading.",
        "org.objectweb.", "org.spongepowered.", "io.netty.buffer.", "it.unimi.dsi.fastutil.longs.Long2Long",
        "com.mojang.datafixers.", "net.minecraft.world.item.crafting.Ingredient", "net.minecraft.world.item.crafting.Shap",
        "net.minecraft.advancements.", "net.minecraft.world.level.storage.loot.", "net.minecraft.client.gui.font.",
        "net.minecraft.world.level.levelgen.DensityFunction", "net.minecraft.world.level.levelgen.NoiseChunk",
        "net.minecraft.world.level.levelgen.synth.", "net.minecraft.world.level.levelgen.feature.",
        "net.minecraft.world.level.levelgen.placement.", "net.minecraft.world.level.levelgen.carver.",
        "net.minecraft.world.level.levelgen.structure.pools.", "net.minecraft.world.level.levelgen.Heightmap",
        "net.minecraft.world.level.chunk.LevelChunkSection", "net.minecraft.world.level.chunk.PalettedContainer",
        "net.minecraft.world.level.chunk.DataLayer", "net.minecraft.util.BitStorage", "net.minecraft.util.SimpleBitStorage",
        "net.minecraft.util.ZeroBitStorage", "net.minecraft.util.datafix.", "net.minecraft.util.parsing.",
        "com.seibel.distanthorizons.core.pos.", "net.caffeinemc.mods.sodium.client.render.chunk.data.",
        "net.caffeinemc.mods.sodium.client.render.chunk.compile.", "net.caffeinemc.mods.sodium.client.render.chunk.lists.",
        "net.caffeinemc.mods.sodium.client.render.chunk.region.", "xaero.map.region.MapBlock", "xaero.map.region.Overlay",
        "dev.latvian.mods.rhino.JavaMembers", "dev.latvian.mods.rhino.NativeJavaMethod", "dev.latvian.mods.rhino.MemberBox",
        "dev.latvian.mods.rhino.FieldAndMethods", "mezz.jei.gui.ingredients.", "mezz.jei.library.recipes.collect.",
        "mezz.jei.common.ingredients.", "net.minecraft.world.item.component.", "net.minecraft.core.component.",
        "net.minecraft.world.phys.shapes.", "org.antlr.", "io.github.douira.glsl_transformer.",
        "me.pepperbell.continuity.client.model.", "wf.t3d.Template$", "com.lycoris.loconautics.content.boiler.RaisedBoilerModel",
        "net.neoforged.neoforgespi.language.", "cc.sighs.oelib.misc.scan.", "net.minecraft.client.model.geom.",
        "com.maxenonyme.vortexengine.light.Glow", "net.minecraft.world.item.crafting.RecipeHolder",
    };

    private static sun.misc.Unsafe unsafe;
    private static final Map<Class<?>, Acc[]> FIELDS = new HashMap<>();
    private static final Map<Class<?>, Boolean> WALK = new HashMap<>();
    private static Set<Object> current;
    private static Class<?> connectionClass;

    private WfLeakFinder() {
    }

    /** One reference field of a class: read by offset where possible, else by reflection. */
    private static final class Acc {
        final String name;
        final long offset;
        final Field field;

        Acc(String name, long offset, Field field) {
            this.name = name;
            this.offset = offset;
            this.field = field;
        }

        Object get(Object o) {
            try {
                return field == null ? unsafe.getObject(o, offset) : field.get(o);
            } catch (Throwable t) {
                return null;
            }
        }
    }

    private static final class Root {
        final String label;

        Root(String label) {
            this.label = label;
        }
    }

    public static void run(String name) {
        String clean = name.replaceAll("[^A-Za-z0-9_]", "");
        if (clean.isEmpty()) {
            return;
        }
        Thread t = new Thread(() -> {
            String out;
            try {
                out = find();
            } catch (Throwable e) {
                StringBuilder b = new StringBuilder("failed: " + e + "\n");
                for (StackTraceElement s : e.getStackTrace()) {
                    b.append("   at ").append(s).append('\n');
                }
                out = b.toString();
            }
            try {
                Files.writeString(FMLPaths.GAMEDIR.get().resolve("logs").resolve("wf_leaks_" + clean + ".txt"), out);
            } catch (Throwable e) {
                // nothing to do
            }
            FIELDS.clear();
            WALK.clear();
            current = null;
            WfPerf.write("leaks: finder " + clean + " done");
        }, "wf-leak-finder");
        t.setDaemon(true);
        t.setPriority(Thread.MIN_PRIORITY);
        t.start();
    }

    @SuppressWarnings({"unchecked", "deprecation", "removal"})
    private static String find() throws Throwable {
        long t0 = System.nanoTime();
        Field tu = sun.misc.Unsafe.class.getDeclaredField("theUnsafe");
        tu.setAccessible(true);
        unsafe = (sun.misc.Unsafe) tu.get(null);
        Field il = MethodHandles.Lookup.class.getDeclaredField("IMPL_LOOKUP");
        MethodHandles.Lookup lookup = (MethodHandles.Lookup) unsafe.getObject(unsafe.staticFieldBase(il), unsafe.staticFieldOffset(il));
        VarHandle classesOf = lookup.findVarHandle(ClassLoader.class, "classes", ArrayList.class);

        // what counts as current
        Set<Object> cur = Collections.newSetFromMap(new IdentityHashMap<>());
        MinecraftServer server = ServerLifecycleHooks.getCurrentServer();
        if (server != null) {
            cur.add(server);
            for (Level l : server.getAllLevels()) {
                cur.add(l);
            }
        }
        if (FMLEnvironment.dist == net.neoforged.api.distmarker.Dist.CLIENT) {
            WfLeaksClient.current(cur);
            try {
                connectionClass = Class.forName("net.minecraft.client.multiplayer.ClientPacketListener", false, WfLeakFinder.class.getClassLoader());
            } catch (Throwable e) {
                connectionClass = null;
            }
        }
        current = cur;

        // every class of the loaders that hold the game and its libraries
        Set<ClassLoader> loaders = Collections.newSetFromMap(new IdentityHashMap<>());
        for (ClassLoader cl = WfLeakFinder.class.getClassLoader(); cl != null; cl = cl.getParent()) {
            loaders.add(cl);
        }
        for (ClassLoader cl = Thread.currentThread().getContextClassLoader(); cl != null; cl = cl.getParent()) {
            loaders.add(cl);
        }
        loaders.add(MinecraftServer.class.getClassLoader());
        loaders.add(com.google.common.collect.ImmutableList.class.getClassLoader());
        loaders.add(io.netty.channel.Channel.class.getClassLoader());
        loaders.remove(null);
        List<Class<?>> classes = new ArrayList<>();
        for (ClassLoader cl : loaders) {
            ArrayList<Class<?>> list = (ArrayList<Class<?>>) classesOf.get(cl);
            if (list != null) {
                synchronized (list) {
                    classes.addAll(list);
                }
            }
        }

        IdentityHashMap<Object, Object> seen = new IdentityHashMap<>(MAX + 1024);
        Map<String, int[]> counts = new HashMap<>();
        Map<String, String> examples = new HashMap<>();
        List<Object> level = new ArrayList<>();
        int statics = 0;
        int skipped = 0;
        for (Class<?> c : classes) {
            Field[] fs;
            try {
                if (c.isArray() || c.isPrimitive() || unsafe.shouldBeInitialized(c)) {
                    continue;
                }
                fs = c.getDeclaredFields();
            } catch (Throwable e) {
                skipped++;
                continue;
            }
            for (Field f : fs) {
                if (!Modifier.isStatic(f.getModifiers()) || f.getType().isPrimitive()) {
                    continue;
                }
                Object v;
                try {
                    v = unsafe.getObject(unsafe.staticFieldBase(f), unsafe.staticFieldOffset(f));
                } catch (Throwable e) {
                    try {
                        f.setAccessible(true);
                        v = f.get(null);
                    } catch (Throwable e2) {
                        continue;
                    }
                }
                if (v == null) {
                    continue;
                }
                statics++;
                Root root = new Root(c.getName() + "." + f.getName());
                int k = kind(v);
                if (k == 2) {
                    note(counts, examples, root.label + WfLeaks.joinOf(v), v, root.label + "  ==>  " + v.getClass().getName());
                } else if (walk(v.getClass()) && seen.putIfAbsent(v, root) == null) {
                    level.add(v);
                }
            }
        }

        // what live threads hold: their thread-locals, their task and the fields of mod thread classes
        int threads = 0;
        for (Thread th : Thread.getAllStackTraces().keySet()) {
            if (th == Thread.currentThread()) {
                continue;
            }
            threads++;
            for (Acc a : fields(th.getClass())) {
                Object v = a.get(th);
                if (v == null) {
                    continue;
                }
                Root root = new Root("thread \"" + th.getName() + "\" (" + th.getClass().getName() + ")." + a.name);
                int k = kind(v);
                if (k == 2) {
                    note(counts, examples, root.label + WfLeaks.joinOf(v), v, root.label + "  ==>  " + v.getClass().getName());
                } else if (walk(v.getClass()) && seen.putIfAbsent(v, root) == null) {
                    level.add(v);
                }
            }
        }

        StringBuilder perDepth = new StringBuilder();
        int depth = 0;
        boolean full = false;
        boolean late = false;
        while (!level.isEmpty() && !late) {
            depth++;
            List<Object> next = new ArrayList<>();
            int i = 0;
            for (Object o : level) {
                if ((++i & 0xFFFF) == 0 && System.nanoTime() - t0 > MAX_NANOS) {
                    late = true;
                    break;
                }
                if (o instanceof Object[] arr) {
                    for (Object child : arr) {
                        full |= visit(o, child, seen, next, counts, examples);
                    }
                } else {
                    for (Acc a : fields(o.getClass())) {
                        full |= visit(o, a.get(o), seen, next, counts, examples);
                    }
                    if (o instanceof java.lang.ref.SoftReference<?> soft) {
                        // a soft reference does not count as holding, but one that is used all the time never lets go
                        full |= visit(o, soft.get(), seen, next, counts, examples);
                    }
                }
            }
            perDepth.append(' ').append(depth).append(':').append(next.size());
            level = next;
        }
        Map<Class<?>, int[]> byClass = new HashMap<>();
        for (Object o : seen.keySet()) {
            byClass.computeIfAbsent(o.getClass(), x -> new int[1])[0]++;
        }
        List<Map.Entry<Class<?>, int[]>> top = new ArrayList<>(byClass.entrySet());
        top.sort((x, y) -> y.getValue()[0] - x.getValue()[0]);

        StringBuilder b = new StringBuilder();
        b.append("leak finder: ").append(classes.size()).append(" classes (").append(skipped).append(" unreadable), ")
            .append(statics).append(" static references, walked ").append(seen.size()).append(" objects to depth ").append(depth)
            .append(full ? " (object limit reached)" : "").append(late ? " (time limit reached)" : "")
            .append(" in ").append((System.nanoTime() - t0) / 1_000_000_000L).append(" s\n");
        b.append(threads).append(" threads; new objects per depth:").append(perDepth).append('\n');
        b.append("most walked classes:");
        for (int i = 0; i < Math.min(30, top.size()); i++) {
            b.append("\n   ").append(top.get(i).getValue()[0]).append("  ").append(top.get(i).getKey().getName());
        }
        b.append("\n");
        try {
            b.append("objects waiting for their finalizer: ")
                .append(java.lang.management.ManagementFactory.getMemoryMXBean().getObjectPendingFinalizationCount()).append('\n');
        } catch (Throwable e) {
            // not available
        }
        b.append("old world objects still in memory (weakly watched): ").append(WfLeaks.oldWorlds()).append('\n');
        b.append("current: server ").append(server == null ? "none" : server.getClass().getSimpleName()).append(", ")
            .append(cur.size()).append(" current objects\n");
        b.append("static fields that still lead to something that is not current (count = different objects/paths):\n\n");
        List<Map.Entry<String, int[]>> rows = new ArrayList<>(counts.entrySet());
        rows.sort((x, y) -> y.getValue()[0] - x.getValue()[0]);
        for (Map.Entry<String, int[]> e : rows) {
            b.append(e.getValue()[0]).append("x  ").append(e.getKey()).append('\n').append("      ").append(examples.get(e.getKey())).append("\n\n");
        }
        if (rows.isEmpty()) {
            b.append("none found\n");
        }
        b.append("\nthreads (a thread's own variables cannot be read; a thread left over from an old world shows here):\n");
        List<String> lines = new ArrayList<>();
        for (Map.Entry<Thread, StackTraceElement[]> e : Thread.getAllStackTraces().entrySet()) {
            Thread th = e.getKey();
            StringBuilder l = new StringBuilder(th.getName()).append(" [").append(th.getState()).append(th.isDaemon() ? ", daemon" : "").append("]");
            int n = 0;
            for (StackTraceElement f : e.getValue()) {
                String c = f.getClassName();
                if (c.startsWith("jdk.internal.") || c.startsWith("java.util.concurrent.locks.") || c.startsWith("java.lang.Object")) {
                    continue;
                }
                l.append(n == 0 ? "  " : " < ").append(c.substring(c.lastIndexOf('.') + 1)).append('.').append(f.getMethodName());
                if (++n >= 7) {
                    break;
                }
            }
            lines.add(l.toString());
        }
        Collections.sort(lines);
        for (String l : lines) {
            b.append("   ").append(l).append('\n');
        }
        return b.toString();
    }

    /** True when the object limit stopped this child from being walked. */
    private static boolean visit(Object parent, Object child, IdentityHashMap<Object, Object> seen, List<Object> next,
                                 Map<String, int[]> counts, Map<String, String> examples) {
        if (child == null) {
            return false;
        }
        if (child instanceof net.minecraft.world.item.ItemStack stack) {
            // an item stack is not walked, but it can stand for an entity (item frame, dropped item, holder)
            child = stack.getEntityRepresentation();
            if (child == null) {
                return false;
            }
        }
        int k = kind(child);
        if (k == 2) {
            // path back to the static field
            List<Object> chain = new ArrayList<>();
            Object p = parent;
            Root root = null;
            while (p != null && chain.size() < 64) {
                chain.add(p);
                Object up = seen.get(p);
                if (up instanceof Root r) {
                    root = r;
                    break;
                }
                p = up;
            }
            String label = root == null ? "?" : root.label;
            String key = label + "  ==>  " + child.getClass().getName() + WfLeaks.joinOf(child);
            int[] n = counts.get(key);
            if (n == null || n[0] < 3) {
                StringBuilder s = new StringBuilder(label);
                for (int i = chain.size() - 1; i >= 0; i--) {
                    Object o = chain.get(i);
                    Object under = i == 0 ? child : chain.get(i - 1);
                    s.append("\n         -> ").append(o.getClass().getName()).append(o instanceof Object[] ? "" : "." + nameOf(o, under));
                }
                s.append("\n         -> ").append(child.getClass().getName());
                note(counts, examples, key, child, s.toString());
            } else {
                n[0]++;
            }
            return false;
        }
        if (!walk(child.getClass())) {
            return false;
        }
        if (seen.size() >= MAX) {
            return !seen.containsKey(child);
        }
        if (seen.putIfAbsent(child, parent) == null) {
            next.add(child);
        }
        return false;
    }

    private static void note(Map<String, int[]> counts, Map<String, String> examples, String key, Object target, String path) {
        counts.computeIfAbsent(key, x -> new int[1])[0]++;
        examples.putIfAbsent(key, path);
    }

    private static String nameOf(Object parent, Object child) {
        if (parent instanceof java.lang.ref.SoftReference<?> soft && soft.get() == child) {
            return "(SOFT reference)";
        }
        for (Acc a : fields(parent.getClass())) {
            if (a.get(parent) == child) {
                return a.name;
            }
        }
        return "?";
    }

    /** 0 = ordinary object, 1 = a world object that is current (not walked into), 2 = a world object that is not. */
    private static int kind(Object o) {
        try {
            if (o instanceof Level l) {
                if (current.contains(l)) {
                    return 1;
                }
                try {
                    MinecraftServer of = l.getServer();
                    if (of != null && current.contains(of)) {
                        return 1;
                    }
                } catch (Throwable t) {
                    // a fake level that cannot say
                }
                return 2;
            }
            if (o instanceof MinecraftServer) {
                return current.contains(o) ? 1 : 2;
            }
            if (o instanceof Entity e) {
                Level l = e.level();
                return l == null || current.contains(l) ? 1 : 2;
            }
            if (o instanceof BlockEntity be) {
                Level l = be.getLevel();
                return l == null || current.contains(l) ? 1 : 2;
            }
            if (o instanceof LevelChunk lc) {
                Level l = lc.getLevel();
                return l == null || current.contains(l) ? 1 : 2;
            }
            if (o instanceof ChunkAccess) {
                return 1;
            }
            if (connectionClass != null && connectionClass.isInstance(o)) {
                return current.contains(o) ? 1 : 2;
            }
        } catch (Throwable t) {
            return 1;
        }
        return 0;
    }

    private static boolean walk(Class<?> c) {
        Boolean w = WALK.get(c);
        if (w != null) {
            return w;
        }
        boolean ok = true;
        if (c.isArray()) {
            Class<?> e = c.getComponentType();
            ok = !e.isPrimitive() && e != String.class && (e.isArray() || e.isInterface() || e == Object.class || walk(e) || !Modifier.isFinal(e.getModifiers()));
        } else if (c == String.class || c == Class.class || c == Object.class || Number.class.isAssignableFrom(c) || c == Boolean.class
            || c == Character.class || c.isEnum() && fieldsOrEmpty(c).length == 0 || ClassLoader.class.isAssignableFrom(c)
            || java.lang.ref.Reference.class.isAssignableFrom(c) && !java.lang.ref.SoftReference.class.isAssignableFrom(c) && !hasOwnRefs(c)) {
            ok = false;
        } else {
            String n = c.getName();
            for (String p : NO_WALK) {
                if (n.startsWith(p)) {
                    ok = false;
                    break;
                }
            }
        }
        WALK.put(c, ok);
        return ok;
    }

    private static Acc[] fieldsOrEmpty(Class<?> c) {
        try {
            return fields(c);
        } catch (Throwable t) {
            return new Acc[0];
        }
    }

    private static boolean hasOwnRefs(Class<?> c) {
        return fieldsOrEmpty(c).length > 0;
    }

    /** The reference fields of a class and its parents; what a weak or soft reference points at is left out. */
    @SuppressWarnings({"deprecation", "removal"})
    private static Acc[] fields(Class<?> c) {
        Acc[] cached = FIELDS.get(c);
        if (cached != null) {
            return cached;
        }
        List<Acc> list = new ArrayList<>();
        for (Class<?> k = c; k != null && k != Object.class; k = k.getSuperclass()) {
            if (k == java.lang.ref.Reference.class || k == java.lang.ref.SoftReference.class || k == java.lang.ref.WeakReference.class
                || k == java.lang.ref.PhantomReference.class) {
                continue;
            }
            Field[] fs;
            try {
                fs = k.getDeclaredFields();
            } catch (Throwable t) {
                continue;
            }
            for (Field f : fs) {
                if (Modifier.isStatic(f.getModifiers()) || f.getType().isPrimitive()) {
                    continue;
                }
                try {
                    list.add(new Acc(f.getName(), unsafe.objectFieldOffset(f), null));
                } catch (Throwable t) {
                    try {
                        f.setAccessible(true);
                        list.add(new Acc(f.getName(), 0L, f));
                    } catch (Throwable t2) {
                        // cannot be read
                    }
                }
            }
        }
        Acc[] out = list.toArray(new Acc[0]);
        FIELDS.put(c, out);
        return out;
    }
}

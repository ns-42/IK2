package wf.tweaks.leaks;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Collection;
import java.util.Map;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.server.ServerStoppedEvent;
import wf.tweaks.perf.WfPerf;
import wf.tweaks.perf.WfRhino;

/**
 * Leaving a world and joining again kept the whole old world in memory, about half a gigabyte to a gigabyte each
 * time, because a few mods keep a reference to it in a static field. When the server has stopped, those are let go.
 */
@EventBusSubscriber(modid = "wf_tweaks")
public final class WfLeaks {
    private WfLeaks() {
    }

    private static final java.util.List<java.lang.ref.WeakReference<Object>> OLD = new java.util.concurrent.CopyOnWriteArrayList<>();
    /**
     * Cleared references arrive here. The watch must never call get() on a reference: with a concurrent collector
     * (ZGC) a get() during marking keeps the object alive for that round, so asking every few seconds kept the old
     * worlds in memory for ever — the measuring itself was the last "holder" (found with the heap dump reader).
     */
    private static final java.lang.ref.ReferenceQueue<Object> GONE = new java.lang.ref.ReferenceQueue<>();
    private static final java.util.Map<java.lang.ref.WeakReference<Object>, String> KIND = new java.util.concurrent.ConcurrentHashMap<>();
    private static final java.util.Map<java.lang.ref.WeakReference<Object>, Integer> JOIN = new java.util.concurrent.ConcurrentHashMap<>();
    /** How many worlds have been joined in this start of the game (set by the client side). */
    public static volatile int joins;

    /** Test help: " [from join N]" for a remembered old world object or something that lives in one, else "". */
    public static String joinOf(Object o) {
        try {
            Object level = o;
            if (o instanceof net.minecraft.world.entity.Entity e) {
                level = e.level();
            } else if (o instanceof net.minecraft.world.level.block.entity.BlockEntity be) {
                level = be.getLevel();
            } else if (o instanceof net.minecraft.world.level.chunk.LevelChunk lc) {
                level = lc.getLevel();
            }
            for (java.lang.ref.WeakReference<Object> r : OLD) {
                Object x = r.get();
                if (x != null && (x == o || x == level)) {
                    return " [from join " + JOIN.get(r) + "]";
                }
            }
        } catch (Throwable t) {
            // no tag
        }
        return "";
    }

    /** Test help: notes (weakly) a world object that has just been left, so it can be seen later whether it is gone. */
    public static void remember(Object o) {
        if (o != null) {
            java.lang.ref.WeakReference<Object> r = new java.lang.ref.WeakReference<>(o, GONE);
            JOIN.put(r, joins);
            KIND.put(r, o.getClass().getSimpleName());
            OLD.add(r);
        }
    }

    /** Counted by the Distant Horizons level mixin: beacon save caches taken out of the once-a-second check. */
    public static volatile int beaconCachesClosed;

    private static String lastWatch = "none";

    /** Test help: writes to the perf log whenever the set of old world objects still in memory changes. */
    public static void watch() {
        if (!WfPerf.log) {
            return;
        }
        String now = oldWorlds() + "; far-view beacon caches closed so far " + beaconCachesClosed + ", save caches still checked every second " + checkedSaveCaches();
        if (!now.equals(lastWatch)) {
            lastWatch = now;
            WfPerf.write("leaks: old world objects still in memory: " + now);
        }
    }

    /** Test help: how many entries Distant Horizons' once-a-second save cache check has (-1: not there). */
    private static int checkedSaveCaches() {
        try {
            Field f = Class.forName("com.seibel.distanthorizons.core.util.delayedSaveCache.AbstractDelayedSaveCache", false,
                WfLeaks.class.getClassLoader()).getDeclaredField("SAVE_CACHE_SET");
            f.setAccessible(true);
            return ((Collection<?>) f.get(null)).size();
        } catch (Throwable t) {
            return -1;
        }
    }

    /** Sets to null every non-final field of this object that holds a world, an entity or a block entity. */
    public static int forgetWorldRefs(Object o) {
        int n = 0;
        if (o == null) {
            return 0;
        }
        for (Class<?> c = o.getClass(); c != null && c != Object.class; c = c.getSuperclass()) {
            for (Field f : c.getDeclaredFields()) {
                try {
                    if (Modifier.isStatic(f.getModifiers()) || Modifier.isFinal(f.getModifiers()) || f.getType().isPrimitive()) {
                        continue;
                    }
                    f.setAccessible(true);
                    Object v = f.get(o);
                    if (v instanceof net.minecraft.world.level.Level || v instanceof net.minecraft.world.entity.Entity
                        || v instanceof net.minecraft.world.level.block.entity.BlockEntity) {
                        f.set(o, null);
                        n++;
                    }
                } catch (Throwable t) {
                    // leave this field
                }
            }
        }
        return n;
    }

    /** Test help: the tick counts of the servers left before the latest one (the latest may still be held as "the last server"). */
    public static String oldServerTicks() {
        int latest = 0;
        for (java.lang.ref.WeakReference<Object> r : OLD) {
            latest = Math.max(latest, JOIN.getOrDefault(r, 0));
        }
        boolean running = net.neoforged.neoforge.server.ServerLifecycleHooks.getCurrentServer() != null;
        StringBuilder b = new StringBuilder();
        for (java.lang.ref.WeakReference<Object> r : OLD) {
            if (r.get() instanceof net.minecraft.server.MinecraftServer server && (running || JOIN.getOrDefault(r, 0) < latest)) {
                b.append(b.length() == 0 ? "" : ",").append(server.getTickCount());
            }
        }
        return b.toString();
    }

    /** Test help: the tick counts of the players of worlds left earlier that are still in memory (client side of the old world). */
    public static String oldPlayerTicks() {
        StringBuilder b = new StringBuilder();
        for (java.lang.ref.WeakReference<Object> r : OLD) {
            if ("LocalPlayer".equals(KIND.get(r)) && r.get() instanceof net.minecraft.world.entity.Entity e) {
                b.append(b.length() == 0 ? "" : ",").append(e.tickCount);
            }
        }
        return b.toString();
    }

    /** Test help: the tick counts of the old servers still in memory, to tell them apart in a heap dump. */
    public static String describeServers() {
        StringBuilder b = new StringBuilder();
        for (java.lang.ref.WeakReference<Object> r : OLD) {
            if (r.get() instanceof net.minecraft.server.MinecraftServer server) {
                b.append("join ").append(JOIN.get(r)).append(": ").append(server.getClass().getSimpleName()).append(" tickCount=")
                    .append(server.getTickCount()).append('\n');
            }
        }
        return b.toString();
    }

    /** Test help: which of the remembered old world objects are still in memory (does not touch the objects). */
    public static String oldWorlds() {
        java.lang.ref.Reference<?> dead;
        while ((dead = GONE.poll()) != null) {
            OLD.remove(dead);
            JOIN.remove(dead);
            KIND.remove(dead);
        }
        java.util.Map<String, Integer> n = new java.util.TreeMap<>();
        for (java.lang.ref.WeakReference<Object> r : OLD) {
            n.merge("join" + JOIN.get(r) + ":" + KIND.get(r), 1, Integer::sum);
        }
        return n.isEmpty() ? "none" : n.toString();
    }

    @SubscribeEvent(priority = EventPriority.LOWEST)
    public static void stopped(ServerStoppedEvent event) {
        try {
            remember(event.getServer());
            for (net.minecraft.server.level.ServerLevel l : event.getServer().getAllLevels()) {
                remember(l);
            }
        } catch (Throwable t) {
            // only for the test report
        }
        // Alex's Mobs: one whale spawner per ServerLevel, kept for ever in a static map
        int a = clear("com.github.alexthe666.alexsmobs.event.ServerEvents", "BEACHED_CACHALOT_WHALE_SPAWNER_MAP");
        // Hands On Extras: remembers the last recipe manager it looked at; it looks again when it needs one
        int b = forget("com.handsonextras.Recipes", "II", Object.class);
        // Random Village Names: the signed villages of every ServerLevel, read again from the world when asked for
        int d = clear("com.serilum.randomvillagenames_common_neoforge.util.Util", "signedVillages");
        // Own guild hooks: checks waiting for a later tick each hold their ServerLevel; a check whose time never came
        // (the world was left first) stayed in the list for ever, and the whole old world with it
        int e = -1;
        try {
            Field pf = Class.forName("wf.guildhooks.WfResidentTargets", false, WfLeaks.class.getClassLoader()).getDeclaredField("PENDING");
            pf.setAccessible(true);
            Object list = pf.get(null);
            if (list instanceof Collection<?> waiting) {
                synchronized (list) {
                    e = waiting.size();
                    waiting.clear();
                }
            }
        } catch (Throwable t) {
            // guild hooks not there
        }
        // KubeJS: every thread that ran server scripts keeps a script context that points at the old script manager
        int c = WfRhino.dropServerContexts();
        retireLodTimers();
        int tracked = -1;
        try {
            Field tm = Class.forName("dev.uncandango.alltheleaks.mixin.Trackable", false, WfLeaks.class.getClassLoader()).getDeclaredField("TRACKABLE_MAP");
            tm.setAccessible(true);
            tracked = 0;
            for (Object set : ((Map<?, ?>) tm.get(null)).values()) {
                tracked += ((Collection<?>) set).size();
            }
        } catch (Throwable t) {
            // All The Leaks not there
        }
        WfPerf.write("leaks: All The Leaks is watching " + tracked + " objects (0 = its bookkeeping is off)");
        if (WfPerf.log) {
            WfPerf.write("leaks: server stopped, let go: whale spawner map " + a + ", recipe manager " + b + ", script contexts " + c + ", village sign map " + d + ", waiting guild checks " + e);
        }
    }

    /**
     * Distant Horizons starts one java.util.Timer ("ChunkSaveIgnoreTimer") per world generator and never cancels it (the
     * generator's close() is empty). An idle Timer thread keeps the last task it ran, and that task points at the
     * generator and so at its ServerLevel: every world left stayed in memory whole, server and all, one more per
     * rejoin. The timers that exist when a server has stopped belong to that server; a little later (its last
     * 5-second tasks have run by then) they are told to finish, exactly as Timer.cancel() would.
     */
    private static void retireLodTimers() {
        java.util.List<Thread> timers = new java.util.ArrayList<>();
        try {
            for (Thread t : Thread.getAllStackTraces().keySet()) {
                if (t.getName().contains("ChunkSaveIgnoreTimer") && t.getClass().getName().equals("java.util.TimerThread")) {
                    timers.add(t);
                }
            }
        } catch (Throwable t) {
            return;
        }
        if (timers.isEmpty()) {
            return;
        }
        Thread worker = new Thread(() -> {
            int done = 0;
            try {
                Thread.sleep(15_000L);
                Field tu = sun.misc.Unsafe.class.getDeclaredField("theUnsafe");
                tu.setAccessible(true);
                sun.misc.Unsafe unsafe = (sun.misc.Unsafe) tu.get(null);
                Class<?> c = timers.get(0).getClass();
                long queueAt = unsafe.objectFieldOffset(c.getDeclaredField("queue"));
                long mayAt = unsafe.objectFieldOffset(c.getDeclaredField("newTasksMayBeScheduled"));
                for (Thread t : timers) {
                    Object queue = unsafe.getObject(t, queueAt);
                    if (queue == null || !t.isAlive()) {
                        continue;
                    }
                    synchronized (queue) {
                        unsafe.putBoolean(t, mayAt, false);
                        queue.notifyAll();
                    }
                    done++;
                }
            } catch (Throwable e) {
                WfPerf.write("leaks: world generator timers could not be finished: " + e);
            }
            WfPerf.write("leaks: finished " + done + " of " + timers.size() + " leftover world generator timers");
        }, "wf-leaks-timers");
        worker.setDaemon(true);
        worker.start();
    }

    /** Empties a static map or collection of another mod. Returns how many entries went, -1 if it is not there. */
    public static int clear(String className, String fieldName) {
        try {
            Field f = Class.forName(className, false, WfLeaks.class.getClassLoader()).getDeclaredField(fieldName);
            if (!Modifier.isStatic(f.getModifiers())) {
                return -1;
            }
            f.setAccessible(true);
            Object v = f.get(null);
            if (v instanceof Map<?, ?> m) {
                int n = m.size();
                m.clear();
                return n;
            }
            if (v instanceof Collection<?> c) {
                int n = c.size();
                c.clear();
                return n;
            }
            return -1;
        } catch (Throwable t) {
            return -1;
        }
    }

    /** Sets a static, non-final reference field to null whatever its type. 1 if something was let go. */
    public static int forget(String className, String fieldName) {
        try {
            Field f = Class.forName(className, false, WfLeaks.class.getClassLoader()).getDeclaredField(fieldName);
            if (!Modifier.isStatic(f.getModifiers()) || Modifier.isFinal(f.getModifiers()) || f.getType().isPrimitive()) {
                return -1;
            }
            f.setAccessible(true);
            if (f.get(null) == null) {
                return 0;
            }
            f.set(null, null);
            return 1;
        } catch (Throwable t) {
            return -1;
        }
    }

    /** Sets a static field of another mod to null if it has exactly the expected type. 1 if something was let go. */
    public static int forget(String className, String fieldName, Class<?> type) {
        try {
            Field f = Class.forName(className, false, WfLeaks.class.getClassLoader()).getDeclaredField(fieldName);
            if (!Modifier.isStatic(f.getModifiers()) || Modifier.isFinal(f.getModifiers()) || f.getType() != type) {
                return -1;
            }
            f.setAccessible(true);
            if (f.get(null) == null) {
                return 0;
            }
            f.set(null, null);
            return 1;
        } catch (Throwable t) {
            return -1;
        }
    }
}

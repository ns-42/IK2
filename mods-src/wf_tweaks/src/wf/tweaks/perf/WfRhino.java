package wf.tweaks.perf;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.block.Block;

/**
 * KubeJS (Rhino) keeps, per thread that runs scripts, a full list of the methods of every Java class a script has
 * touched. A script that looks at every item or block leaves a list of several hundred methods for each of the
 * thousands of item and block classes; that was about half a gigabyte. The lists are only a cache: Rhino builds one
 * again the moment a script touches that class. trim() drops the lists of item and block classes.
 */
public final class WfRhino {
    private static final Map<Object, String> CONTEXTS = Collections.synchronizedMap(new WeakHashMap<>());
    private static Field table;
    private static Field members;
    private static Field staticMembers;

    private WfRhino() {
    }

    public static void seen(Object cx) {
        CONTEXTS.put(cx, Thread.currentThread().getName());
    }

    @SuppressWarnings("unchecked")
    private static Map<Class<?>, Object> table(Object cx) throws Exception {
        if (table == null) {
            Class<?> c = cx.getClass();
            while (c != null && !c.getName().equals("dev.latvian.mods.rhino.Context")) {
                c = c.getSuperclass();
            }
            Field f = c.getDeclaredField("classTable");
            f.setAccessible(true);
            table = f;
        }
        return (Map<Class<?>, Object>) table.get(cx);
    }

    private static int size(Object javaMembers) {
        try {
            if (members == null) {
                Field a = javaMembers.getClass().getDeclaredField("members");
                a.setAccessible(true);
                Field b = javaMembers.getClass().getDeclaredField("staticMembers");
                b.setAccessible(true);
                staticMembers = b;
                members = a;
            }
            return ((Map<?, ?>) members.get(javaMembers)).size() + ((Map<?, ?>) staticMembers.get(javaMembers)).size();
        } catch (Throwable e) {
            return 0;
        }
    }

    private static boolean content(Class<?> c) {
        return Item.class.isAssignableFrom(c) || Block.class.isAssignableFrom(c);
    }

    private static List<Map.Entry<Object, String>> contexts() {
        synchronized (CONTEXTS) {
            return new ArrayList<>(CONTEXTS.entrySet());
        }
    }

    /** Drops the method lists of item and block classes. Returns how many lists went. */
    public static int trim() {
        int n = 0;
        for (Map.Entry<Object, String> e : contexts()) {
            try {
                Map<Class<?>, Object> t = table(e.getKey());
                if (t == null) {
                    continue;
                }
                for (Class<?> c : new ArrayList<>(t.keySet())) {
                    if (content(c) && t.remove(c) != null) {
                        n++;
                    }
                }
            } catch (Throwable ex) {
                // leave this one alone
            }
        }
        return n;
    }

    /**
     * Empties the script contexts of a server that has stopped. A context sits in a thread-local of every thread that
     * ran server scripts (the render thread in singleplayer) and points at the old script manager, so it would stay
     * for as long as that thread lives. Call only when no server is running. Returns how many were emptied.
     */
    public static int dropServerContexts() {
        int n = 0;
        for (Map.Entry<Object, String> e : contexts()) {
            Object cx = e.getKey();
            if (!cx.getClass().getName().endsWith("KubeJSServerContext")) {
                continue;
            }
            try {
                for (Class<?> c = cx.getClass(); c != null && c != Object.class; c = c.getSuperclass()) {
                    for (Field f : c.getDeclaredFields()) {
                        if (java.lang.reflect.Modifier.isStatic(f.getModifiers()) || f.getType().isPrimitive()) {
                            continue;
                        }
                        f.setAccessible(true);
                        f.set(cx, null);
                    }
                }
                n++;
            } catch (Throwable ex) {
                // leave this one as it is
            }
            CONTEXTS.remove(cx);
        }
        return n;
    }

    public static String report() {
        StringBuilder b = new StringBuilder("KubeJS class lists (one set per thread that ran scripts):\n");
        for (Map.Entry<Object, String> e : contexts()) {
            try {
                Map<Class<?>, Object> t = table(e.getKey());
                if (t == null) {
                    b.append("  ").append(e.getValue()).append(" | ").append(e.getKey().getClass().getSimpleName()).append(": none\n");
                    continue;
                }
                int items = 0;
                int blocks = 0;
                int other = 0;
                long mi = 0;
                long mb = 0;
                long mo = 0;
                List<Object[]> big = new ArrayList<>();
                for (Map.Entry<Class<?>, Object> c : t.entrySet()) {
                    int s = size(c.getValue());
                    if (Item.class.isAssignableFrom(c.getKey())) {
                        items++;
                        mi += s;
                    } else if (Block.class.isAssignableFrom(c.getKey())) {
                        blocks++;
                        mb += s;
                    } else {
                        other++;
                        mo += s;
                        big.add(new Object[] {s, c.getKey().getName()});
                    }
                }
                b.append("  ").append(e.getValue()).append(" | ").append(e.getKey().getClass().getSimpleName()).append(": item classes ").append(items)
                    .append(" (").append(mi).append(" members), block classes ").append(blocks).append(" (").append(mb)
                    .append("), other ").append(other).append(" (").append(mo).append(")\n");
                big.sort((x, y) -> (Integer) y[0] - (Integer) x[0]);
                for (int i = 0; i < big.size() && i < 12; i++) {
                    b.append("      ").append(big.get(i)[0]).append(' ').append(big.get(i)[1]).append('\n');
                }
            } catch (Throwable ex) {
                b.append("  ").append(e.getValue()).append(": failed ").append(ex).append('\n');
            }
        }
        return b.append('\n').toString();
    }
}

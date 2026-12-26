package wf.steelstorage;

import java.lang.reflect.Array;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Map;
import sun.misc.Unsafe;

/** The Sophisticated mods keep their tiers in enums and closed maps. This adds to them without touching their code. */
@SuppressWarnings({"deprecation", "removal", "unchecked"})
final class Raw {
    private static final Unsafe U;

    static {
        try {
            Field f = Unsafe.class.getDeclaredField("theUnsafe");
            f.setAccessible(true);
            U = (Unsafe) f.get(null);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    private Raw() {}

    static Field field(Class<?> c, String name) throws NoSuchFieldException {
        for (Class<?> k = c; k != null; k = k.getSuperclass()) {
            try { return k.getDeclaredField(name); } catch (NoSuchFieldException ignored) { }
        }
        throw new NoSuchFieldException(c.getName() + "." + name);
    }

    static <T> T get(Object owner, String name) throws NoSuchFieldException {
        return (T) U.getObject(owner, U.objectFieldOffset(field(owner.getClass(), name)));
    }

    static <T> T getStatic(Class<?> c, String name) throws NoSuchFieldException {
        U.ensureClassInitialized(c);
        Field f = c.getDeclaredField(name);
        return (T) U.getObjectVolatile(U.staticFieldBase(f), U.staticFieldOffset(f));
    }

    static void setStatic(Class<?> c, String name, Object value) throws NoSuchFieldException {
        U.ensureClassInitialized(c);
        Field f = c.getDeclaredField(name);
        if (!f.getType().isInstance(value)) throw new ClassCastException(c.getName() + "." + name);
        U.putObjectVolatile(U.staticFieldBase(f), U.staticFieldOffset(f), value);
    }

    /** One more constant of an enum, with its own fields filled in. */
    static <E extends Enum<E>> E constant(Class<E> type, String name, int ordinal, String field, Object value) throws Exception {
        U.ensureClassInitialized(type);
        Field own = type.getDeclaredField(field);
        if (!own.getType().isInstance(value)) throw new ClassCastException(type.getName() + "." + field);
        E e = (E) U.allocateInstance(type);
        U.putObject(e, U.objectFieldOffset(Enum.class.getDeclaredField("name")), name);
        U.putInt(e, U.objectFieldOffset(Enum.class.getDeclaredField("ordinal")), ordinal);
        U.putObject(e, U.objectFieldOffset(own), value);
        U.storeFence();
        return e;
    }

    /** Makes values() and valueOf() know the constant. */
    static <E extends Enum<E>> void list(Class<E> type, E constant) throws Exception {
        E[] old = getStatic(type, "$VALUES");
        E[] all = (E[]) Array.newInstance(type, old.length + 1);
        System.arraycopy(old, 0, all, 0, old.length);
        all[old.length] = constant;
        setStatic(type, "$VALUES", all);
    }

    /** A copy of an upgrade definition that leads to other blocks; definitions inside it are copied too. */
    static <T> T retarget(T definition, Map<?, ?> swap) throws InstantiationException {
        T copy = (T) U.allocateInstance(definition.getClass());
        for (Class<?> c = definition.getClass(); c != Object.class; c = c.getSuperclass()) {
            for (Field f : c.getDeclaredFields()) {
                if (Modifier.isStatic(f.getModifiers())) continue;
                long at = U.objectFieldOffset(f);
                Class<?> t = f.getType();
                if (t == int.class) U.putInt(copy, at, U.getInt(definition, at));
                else if (t == boolean.class) U.putBoolean(copy, at, U.getBoolean(definition, at));
                else if (t.isPrimitive()) throw new IllegalStateException("unexpected field " + f);
                else {
                    Object v = U.getObject(definition, at);
                    if (v != null && swap.containsKey(v)) v = swap.get(v);
                    else if (v != null && v.getClass().getSimpleName().endsWith("UpgradeDefinition")) v = retarget(v, swap);
                    U.putObject(copy, at, v);
                }
            }
        }
        U.storeFence();
        return copy;
    }
}

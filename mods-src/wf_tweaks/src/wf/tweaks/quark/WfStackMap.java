package wf.tweaks.quark;

import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.reflect.Field;
import java.util.Map;
import net.minecraft.world.item.ItemStack;

/** Swaps the empty map Quark puts into every new item stack for the one shared empty map. */
public final class WfStackMap {
    private static final MethodHandle SET = find();

    private WfStackMap() {
    }

    private static MethodHandle find() {
        try {
            Field f = ItemStack.class.getDeclaredField("capturedAttributes");
            if (f.getType() != Map.class) {
                return null;
            }
            f.setAccessible(true);
            return MethodHandles.lookup().unreflectSetter(f).asType(java.lang.invoke.MethodType.methodType(void.class, ItemStack.class, Map.class));
        } catch (Throwable e) {
            return null;
        }
    }

    public static void share(ItemStack stack) {
        if (SET != null) {
            try {
                SET.invokeExact(stack, (Map) WfNoMap.INSTANCE);
            } catch (Throwable e) {
                // leave the stack as Quark made it
            }
        }
    }
}

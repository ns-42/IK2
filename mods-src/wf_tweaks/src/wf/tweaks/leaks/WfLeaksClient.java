package wf.tweaks.leaks;

import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.ClientPlayerNetworkEvent;
import net.minecraft.client.Minecraft;
import wf.tweaks.perf.WfPerf;

/** Client side of {@link WfLeaks}: what holds the old client world after leaving it. */
@EventBusSubscriber(modid = "wf_tweaks", value = Dist.CLIENT)
public final class WfLeaksClient {
    private WfLeaksClient() {
    }

    /** For the leak finder: the client's own world, player and connection of this moment. */
    static void current(java.util.Set<Object> into) {
        Minecraft mc = Minecraft.getInstance();
        if (mc.level != null) {
            into.add(mc.level);
        }
        if (mc.player != null) {
            into.add(mc.player);
        }
        if (mc.getConnection() != null) {
            into.add(mc.getConnection());
        }
    }

    private static boolean checked;

    /** Once per start: makes sure the guard against the "Duplicate client extensions registration" start-up crash is in place. */
    @SubscribeEvent
    public static void joined(ClientPlayerNetworkEvent.LoggingIn event) {
        WfLeaks.joins++;
        if (checked) {
            return;
        }
        checked = true;
        String result;
        try {
            Class<?> c = Class.forName("net.neoforged.neoforge.client.extensions.common.ClientExtensionsManager");
            java.lang.reflect.Method m = c.getDeclaredMethod("register", Object.class, java.util.Map.class, Object[].class);
            m.setAccessible(true);
            java.util.Map<Object, Object> scratch = new java.util.HashMap<>();
            Object key = new Object();
            m.invoke(null, new StringBuilder("a"), scratch, new Object[] {key});
            m.invoke(null, new StringBuilder("b"), scratch, new Object[] {key});
            result = "active";
        } catch (java.lang.reflect.InvocationTargetException e) {
            result = "NOT active (" + e.getCause() + ")";
        } catch (Throwable t) {
            result = "could not be checked (" + t + ")";
        }
        org.slf4j.LoggerFactory.getLogger("wf_tweaks").info("[wf_tweaks] guard against the duplicate client extensions start-up crash: {}", result);
        WfPerf.write("start: duplicate client extensions guard " + result);
    }

    @SubscribeEvent(priority = EventPriority.LOWEST)
    public static void left(ClientPlayerNetworkEvent.LoggingOut event) {
        Minecraft mc = Minecraft.getInstance();
        WfLeaks.remember(mc.level);
        WfLeaks.remember(mc.player);
        WfLeaks.remember(mc.getConnection());
        // Ragdollified empties its ragdoll list on leaving but not the body-to-ragdoll map built from it
        int a = WfLeaks.clear("com.raiiiden.ragdollified.client.ClientRagdollManager", "bodyOwners");
        // JEI keeps codecs that are tied to the ingredient list of the first world joined; they are rebuilt when needed
        int j = WfLeaks.clear("mezz.jei.common.codecs.TypedIngredientCodecs", "codecMapCache")
            + WfLeaks.forget("mezz.jei.common.codecs.TypedIngredientCodecs", "ingredientTypeCodec", com.mojang.serialization.Codec.class)
            + WfLeaks.forget("mezz.jei.common.codecs.TypedIngredientCodecs", "ingredientCodec", com.mojang.serialization.MapCodec.class);
        // Hands-On Vanilla: the campfire last drawn from and the world its furnace notes belong to (null = none yet)
        int h = WfLeaks.forget("com.pockyl.handson_vanilla.client.hands.CampfireHands", "drawing")
            + WfLeaks.forget("com.pockyl.handson_vanilla.client.FurnaceContents", "seenIn");
        // our own: the villager last drawn with a 3D skin, the player the guild contracts were last read for
        int o = WfLeaks.forget("wf.layers.McaSkin3D", "entity") + WfLeaks.forget("wf.tweaks.contracts.GuildContracts", "readFor");
        // Fabric API's render context (a field added to LevelRenderer) keeps the world and entity of the last frame drawn
        int f = 0;
        try {
            Object renderer = mc.levelRenderer;
            for (java.lang.reflect.Field field : renderer.getClass().getDeclaredFields()) {
                if (!java.lang.reflect.Modifier.isStatic(field.getModifiers()) && field.getType().getName().endsWith("WorldRenderContextImpl")) {
                    field.setAccessible(true);
                    f += WfLeaks.forgetWorldRefs(field.get(renderer));
                }
            }
        } catch (Throwable t) {
            f = -1;
        }
        // ParCool x Sable remembers per thread the last entity it looked a ship up for; this thread's note is dropped
        int p = -1;
        try {
            java.lang.reflect.Field memo = Class.forName("dev.parcoolxsable.ship.Ships", false, WfLeaksClient.class.getClassLoader()).getDeclaredField("MEMO");
            memo.setAccessible(true);
            if (memo.get(null) instanceof ThreadLocal<?> local) {
                local.remove();
                p = 1;
            }
        } catch (Throwable t) {
            p = -1;
        }
        if (WfPerf.log) {
            WfPerf.write("leaks: left the world, let go: Fabric render context " + f + ", ship memo " + p + ", ragdoll body map " + a + ", JEI codecs " + j + ", Hands-On " + h + ", own " + o);
        }
    }
}

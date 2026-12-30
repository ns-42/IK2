package wf.tweaks.ragfix.client;

import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.RenderLivingEvent;

/** Remembers which model each mob was drawn with, for the measurement at its death: see WfRagFix.lastModel. */
@EventBusSubscriber(modid = "wf_tweaks", value = Dist.CLIENT)
public final class WfRagFixEvents {
    private static int ticks;

    private WfRagFixEvents() {
    }

    @SubscribeEvent
    public static void tick(net.neoforged.neoforge.client.event.ClientTickEvent.Post event) {
        if ((++ticks & 3) == 0) {
            WfRagLook.tick();
        }
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void drawn(RenderLivingEvent.Pre<?, ?> event) {
        WfRagFix.drawn(event.getEntity(), event.getRenderer().getModel());
    }
}

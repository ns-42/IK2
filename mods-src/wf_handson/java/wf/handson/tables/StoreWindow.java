package wf.handson.tables;

import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.ModList;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.ScreenEvent;

/** The row of tables and chests over a chest that was opened from the hands-on view or a Tinkers' window, to go on or back from there. */
@EventBusSubscriber(modid = "wf_handson", value = Dist.CLIENT)
public final class StoreWindow {
    private static Boolean both;

    private StoreWindow() {
    }

    private static boolean on() {
        if (both == null) both = ModList.get().isLoaded("tconstruct") && ModList.get().isLoaded("craftingstation") && ModList.get().isLoaded("diegesis");
        return both;
    }

    private static boolean row(ScreenEvent event) {
        return on() && event.getScreen() instanceof AbstractContainerScreen<?> && HandsTabs.inStore();
    }

    @SubscribeEvent(priority = EventPriority.LOWEST)
    public static void opening(ScreenEvent.Opening event) {
        if (on() && event.getNewScreen() != null) HandsTabs.opening(event.getCurrentScreen() == null, event.getNewScreen() instanceof AbstractContainerScreen<?>);
    }

    @SubscribeEvent
    public static void draw(ScreenEvent.Render.Post event) {
        if (row(event)) HandsTabs.draw(event.getGuiGraphics(), event.getMouseX(), event.getMouseY());
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void click(ScreenEvent.MouseButtonPressed.Pre event) {
        if (row(event) && HandsTabs.click(event.getMouseX(), event.getMouseY(), event.getButton())) event.setCanceled(true);
    }
}

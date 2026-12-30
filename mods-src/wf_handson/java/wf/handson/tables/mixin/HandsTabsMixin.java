package wf.handson.tables.mixin;

import net.minecraft.client.gui.GuiGraphics;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.tables.HandsTabs;

/** The hands-on view: the row of tables on top of it takes its clicks, and nothing behind the row is pointed at. */
@Pseudo
@Mixin(targets = "com.pockyl.diegesis.impl.client.focus.FocusScreen", remap = false)
abstract class HandsTabsMixin {
    @Inject(method = "render", at = @At("TAIL"), remap = false)
    private void wfhandson$row(GuiGraphics graphics, int mouseX, int mouseY, float partialTick, CallbackInfo ci) {
        HandsTabs.draw(graphics, mouseX, mouseY);
    }

    @Inject(method = "mouseClicked", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$click(double mouseX, double mouseY, int button, CallbackInfoReturnable<Boolean> cir) {
        if (HandsTabs.click(mouseX, mouseY, button)) cir.setReturnValue(true);
    }

    @Inject(method = "mouseScrolled", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$scroll(double mouseX, double mouseY, double scrollX, double amount, CallbackInfoReturnable<Boolean> cir) {
        if (HandsTabs.over(mouseX, mouseY)) cir.setReturnValue(true);
    }

    @Inject(method = "covers", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$covers(double mouseX, double mouseY, CallbackInfoReturnable<Boolean> cir) {
        if (HandsTabs.over(mouseX, mouseY)) cir.setReturnValue(true);
    }
}

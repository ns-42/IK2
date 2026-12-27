package wf.handson.mixin;

import net.minecraft.client.gui.screens.Screen;
import net.neoforged.neoforge.event.entity.player.ItemTooltipEvent;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Hands On Extras 1.0.5: every axe's tooltip says "Press R at a log to make a chopping block". Only while Shift is held. */
@Mixin(targets = "com.handsonextras.client.AxeTip", remap = false)
abstract class ChopTipMixin {
    @Inject(method = "II(Lnet/neoforged/neoforge/event/entity/player/ItemTooltipEvent;)V", at = @At("HEAD"), cancellable = true, require = 0)
    private static void wf_handson$onShift(ItemTooltipEvent event, CallbackInfo ci) {
        if (!Screen.hasShiftDown()) ci.cancel();
    }
}

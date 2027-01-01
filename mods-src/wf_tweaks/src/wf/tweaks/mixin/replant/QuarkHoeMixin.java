package wf.tweaks.mixin.replant;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.replant.HoeArea;

/** Breaking crops with a hoe (left click) still takes the ones around, as Quark means it; a harvest that replants does not. */
@Pseudo
@Mixin(targets = "org.violetmoon.quark.content.tweaks.module.HoeHarvestingModule", remap = false)
public abstract class QuarkHoeMixin {
    @Inject(method = "onBlockBroken", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private void wf$keep(CallbackInfo ci) {
        if (HoeArea.replanting()) ci.cancel();
    }
}

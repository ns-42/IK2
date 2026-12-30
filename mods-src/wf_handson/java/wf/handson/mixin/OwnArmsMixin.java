package wf.handson.mixin;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.OwnArms;

/** Diegesis draws the player's own arms at a station here, on his own screen alone. */
@Pseudo
@Mixin(targets = "com.pockyl.diegesis.impl.client.body.HandsRenderer", remap = false)
abstract class OwnArmsMixin {
    @Inject(method = "draw", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$noArms(CallbackInfo ci) {
        if (OwnArms.hidden()) ci.cancel();
    }
}

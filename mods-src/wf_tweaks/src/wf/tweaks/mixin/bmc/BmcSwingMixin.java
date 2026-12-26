package wf.tweaks.mixin.bmc;

import bmc_re.better_mob_combat.logic.ExternalAttackCompat;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.Mob;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.bmc.WfOneSwing;

@Mixin(value = ExternalAttackCompat.class, remap = false)
public abstract class BmcSwingMixin {
    @Inject(method = "handleSwing", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wf$hold(Mob mob, InteractionHand hand, CallbackInfoReturnable<Boolean> cir) {
        if (WfOneSwing.hold(mob, hand)) cir.setReturnValue(true);
    }
}

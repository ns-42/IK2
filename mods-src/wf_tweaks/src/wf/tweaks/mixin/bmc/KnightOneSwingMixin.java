package wf.tweaks.mixin.bmc;

import net.minecraft.world.InteractionHand;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import tallestegg.guardvillagers.common.entities.Guard;
import wf.tweaks.bmc.WfOneSwing;

@Mixin(value = Guard.GuardMeleeGoal.class, remap = false)
public abstract class KnightOneSwingMixin {
    @Redirect(method = "checkAndPerformAttack",
        at = @At(value = "INVOKE", target = "Ltallestegg/guardvillagers/common/entities/Guard;swing(Lnet/minecraft/world/InteractionHand;)V"), remap = false)
    private void wf$oneSwing(Guard guard, InteractionHand hand) {
        WfOneSwing.swing(guard, hand);
    }
}

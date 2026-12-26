package wf.tweaks.mixin.bmc;

import net.conczin.mca.entity.ai.brain.tasks.ExtendedMeleeAttackTask;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.Mob;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wf.tweaks.bmc.WfOneSwing;

@Mixin(value = ExtendedMeleeAttackTask.class, remap = false)
public abstract class McaOneSwingMixin {
    @Redirect(method = "start(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/world/entity/Mob;J)V",
        at = @At(value = "INVOKE", target = "Lnet/minecraft/world/entity/Mob;swing(Lnet/minecraft/world/InteractionHand;)V"), remap = false)
    private void wf$oneSwing(Mob mob, InteractionHand hand) {
        WfOneSwing.swing(mob, hand);
    }
}

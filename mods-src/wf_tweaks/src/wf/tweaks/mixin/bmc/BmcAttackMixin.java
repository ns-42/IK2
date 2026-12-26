package wf.tweaks.mixin.bmc;

import bmc_re.better_mob_combat.logic.MobCombatLogic;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.Mob;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.bmc.WfOneSwing;

@Mixin(value = MobCombatLogic.class, remap = false)
public abstract class BmcAttackMixin {
    @Inject(method = "beginAttack", at = @At("RETURN"), remap = false)
    private static void wf$began(Mob mob, Entity target, CallbackInfoReturnable<Boolean> cir) {
        if (Boolean.TRUE.equals(cir.getReturnValue())) WfOneSwing.attackBegan(mob);
    }

    @Inject(method = "tick", at = @At("HEAD"), remap = false)
    private static void wf$tick(Mob mob, CallbackInfo ci) {
        WfOneSwing.tick(mob);
    }
}

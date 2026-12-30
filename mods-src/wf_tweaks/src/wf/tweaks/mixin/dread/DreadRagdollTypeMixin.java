package wf.tweaks.mixin.dread;

import com.raiiiden.ragdollified.MobModelHelper;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.dread.WfDread;

/**
 * Ragdollified only gives a body to mobs it recognises by class or by name; Ice and Fire's Dread mobs are neither, so
 * they died the vanilla way. The humanoid ones are named here, as RagdollGoblinMixin does for the goblins: the thrall as
 * the thin skeleton build, knight, lich and ghoul as the standard human build. Runs on the server and on the client.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.MobModelHelper", remap = false)
public abstract class DreadRagdollTypeMixin {
    @Inject(method = "getModelTypeFromEntity", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$dreadEntity(LivingEntity entity, CallbackInfoReturnable<MobModelHelper.ModelType> cir) {
        try {
            int kind = WfDread.kind(entity);
            if (kind == WfDread.SKELETON) {
                cir.setReturnValue(MobModelHelper.ModelType.HUMANOID_SKELETON);
            } else if (kind == WfDread.STANDARD) {
                cir.setReturnValue(MobModelHelper.ModelType.HUMANOID_STANDARD);
            }
        } catch (Throwable ignored) {
            // the mod's own answer stands
        }
    }

    @Inject(method = "getModelTypeFromMobType", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$dreadType(String mobType, CallbackInfoReturnable<MobModelHelper.ModelType> cir) {
        try {
            int kind = WfDread.kind(mobType);
            if (kind == WfDread.SKELETON) {
                cir.setReturnValue(MobModelHelper.ModelType.HUMANOID_SKELETON);
            } else if (kind == WfDread.STANDARD) {
                cir.setReturnValue(MobModelHelper.ModelType.HUMANOID_STANDARD);
            }
        } catch (Throwable ignored) {
            // the mod's own answer stands
        }
    }
}

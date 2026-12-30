package wf.tweaks.mixin.dread;

import com.raiiiden.ragdollified.MobModelHelper;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.dread.WfDread;
import wf.tweaks.dread.client.WfDreadClient;

/**
 * The client names a mob's ragdoll type from its model class. Ice and Fire's models are not vanilla models, so the
 * humanoid Dread mobs came out unsupported, and then their picture was not remembered for the ragdoll either.
 * Answers for them first: thrall = skeleton build; knight, lich, ghoul = standard human build, only while a
 * human-shaped copy of their model exists to draw it with.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientMobModelHelper", remap = false)
public abstract class DreadClientTypeMixin {
    @Inject(method = "getActualModelType", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$dread(LivingEntity entity, CallbackInfoReturnable<MobModelHelper.ModelType> cir) {
        try {
            int kind = WfDread.kind(entity);
            if (kind == WfDread.SKELETON) {
                cir.setReturnValue(MobModelHelper.ModelType.HUMANOID_SKELETON);
            } else if (kind == WfDread.STANDARD && WfDreadClient.hasRagdollModel(entity.getType())) {
                cir.setReturnValue(MobModelHelper.ModelType.HUMANOID_STANDARD);
            }
        } catch (Throwable ignored) {
            // the mod's own answer stands
        }
    }
}

package wf.tweaks.mixin.ragfix;

import net.minecraft.client.model.EntityModel;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.ragfix.client.WfRagFix;

/** A model with arms and legs by name is not a human when it also has a tail and a neck: see WfRagFix. */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientMobModelHelper", remap = false)
public abstract class RagHumanoidNamesMixin {
    @Inject(method = "hasHumanoidParts", at = @At("RETURN"), cancellable = true, require = 0, remap = false)
    private static void wf$notAnAnimal(EntityModel<?> model, CallbackInfoReturnable<Boolean> cir) {
        try {
            if (Boolean.TRUE.equals(cir.getReturnValue()) && WfRagFix.looksLikeAnAnimal(model)) {
                cir.setReturnValue(false);
            }
        } catch (Throwable ignored) {
            // the mod's own answer stands
        }
    }
}

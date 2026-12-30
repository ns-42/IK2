package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.client.ClientRagdollManager;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.ragfix.client.WfRagLook;

/**
 * Ragdollified hides a dead mob for good once it had a ragdoll. A dead dragon stays in the world to be harvested, so its
 * own body is shown again when the ragdoll is gone.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdollManager", remap = false)
public abstract class RagCorpseMixin {
    @Inject(method = "shouldHideCorpse", at = @At("RETURN"), cancellable = true, require = 0, remap = false)
    private static void wf$dragonsBody(int entityId, CallbackInfoReturnable<Boolean> cir) {
        if (Boolean.TRUE.equals(cir.getReturnValue()) && !ClientRagdollManager.hasRagdollFor(entityId) && WfRagLook.keepsItsBody(entityId)) {
            cir.setReturnValue(false);
        }
    }
}

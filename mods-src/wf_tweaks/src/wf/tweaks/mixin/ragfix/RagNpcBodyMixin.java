package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.MobModelHelper;
import com.raiiiden.ragdollified.client.ClientRagdoll;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * 12-30 (user: "goblin ragdolls are still separating strangely ... just the little ones"): since 12-21 a small goblin's
 * ragdoll was drawn at his size, but its physics body was still a full-size human's, so head and arms hung on joints too
 * far out. The body is built at his size as well: its height above the ground here, boxes, joints and weights in
 * RagNpcSizeMixin.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdoll", remap = false)
public abstract class RagNpcBodyMixin {
    @Redirect(method = "createRagdollBodies", at = @At(value = "INVOKE", ordinal = 0,
        target = "Lcom/raiiiden/ragdollified/MobModelHelper;humanoidMeshScale(Ljava/lang/String;)F"), require = 0, remap = false)
    private float wf$height(String mobType) {
        return MobModelHelper.humanoidMeshScale(mobType) * WfRagFix.npcSize(mobType, ((ClientRagdoll) (Object) this).getScale());
    }

    /** the last argument of the build that follows at once, on the same thread */
    @Redirect(method = "createRagdollBodies", at = @At(value = "INVOKE", ordinal = 1,
        target = "Lcom/raiiiden/ragdollified/MobModelHelper;humanoidMeshScale(Ljava/lang/String;)F"), require = 0, remap = false)
    private float wf$build(String mobType) {
        WfRagFix.building(WfRagFix.npcSize(mobType, ((ClientRagdoll) (Object) this).getScale()));
        return MobModelHelper.humanoidMeshScale(mobType);
    }

    @Inject(method = "createRagdollBodies", at = @At("RETURN"), require = 0, remap = false)
    private void wf$built(CallbackInfo ci) {
        WfRagFix.building(1.0F);
    }
}

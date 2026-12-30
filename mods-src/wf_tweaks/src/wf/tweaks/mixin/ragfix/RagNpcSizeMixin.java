package wf.tweaks.mixin.ragfix;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * The human body's own size factors (1, or 0.5 and 0.75 for a baby's body and head), from which its boxes, joints,
 * slack and weights are made, times the size of the goblin being built (RagNpcBodyMixin); 1 for everybody else.
 * (index is ONE number in Mixin's annotation: 1.0.133 was built against a stand-in that had a list there, and this mixin
 * did not load.)
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.RagdollBodyFactory", remap = false)
public abstract class RagNpcSizeMixin {
    @ModifyVariable(method = "buildHumanoid", at = @At("STORE"), index = 9, require = 0, remap = false)
    private static float wf$body(float size) {
        return size * WfRagFix.building();
    }

    @ModifyVariable(method = "buildHumanoid", at = @At("STORE"), index = 10, require = 0, remap = false)
    private static float wf$head(float size) {
        return size * WfRagFix.building();
    }

    @ModifyVariable(method = "buildHumanoidJoints", at = @At("STORE"), index = 17, require = 0, remap = false)
    private static float wf$jointBody(float size) {
        return size * WfRagFix.building();
    }

    @ModifyVariable(method = "buildHumanoidJoints", at = @At("STORE"), index = 18, require = 0, remap = false)
    private static float wf$jointHead(float size) {
        return size * WfRagFix.building();
    }
}

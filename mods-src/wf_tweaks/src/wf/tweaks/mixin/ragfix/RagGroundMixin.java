package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.client.GenericRigExtractor;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.ragfix.client.WfRagLook;

/** The ground is only known three blocks around a ragdoll's trunk; a dragon is longer than that and would sink in. */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdoll", remap = false)
public abstract class RagGroundMixin {
    @Shadow(remap = false)
    private GenericRigExtractor.Rig genericRig;
    @Unique
    private GenericRigExtractor.Rig wf$measured;
    @Unique
    private int wf$reach;

    @Inject(method = "baseCollisionRadius", at = @At("RETURN"), cancellable = true, require = 0, remap = false)
    private void wf$wideGround(CallbackInfoReturnable<Integer> cir) {
        GenericRigExtractor.Rig rig = this.genericRig;
        if (rig == null) {
            return;
        }
        if (rig != this.wf$measured) {
            this.wf$measured = rig;
            this.wf$reach = WfRagLook.reach(rig.rig().parts, rig.rig().renderScale);
        }
        if (this.wf$reach > cir.getReturnValue()) {
            cir.setReturnValue(this.wf$reach);
        }
    }
}

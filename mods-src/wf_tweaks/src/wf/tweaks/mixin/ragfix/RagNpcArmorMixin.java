package wf.tweaks.mixin.ragfix;

import com.mojang.blaze3d.vertex.PoseStack;
import com.raiiiden.ragdollified.RagdollTransform;
import com.raiiiden.ragdollified.client.ClientRagdoll;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.renderer.MultiBufferSource;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * 12-30 (user: "the armor is scaling all the way up on the ragdolls for the goblins too"): armour whose model draws itself
 * (the knights' armours) goes a way through Ragdollified that knows no size. For a goblin's ragdoll it is drawn at his
 * size about the middle of his body, with the parts set as far out as that size asks for.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdollRenderer", remap = false)
public abstract class RagNpcArmorMixin {
    @Shadow(remap = false)
    private static void poseHumanoidFromPhysics(HumanoidModel<?> model, RagdollTransform torso, RagdollTransform head, RagdollTransform larm,
        RagdollTransform rarm, RagdollTransform lleg, RagdollTransform rleg) {
        throw new AssertionError();
    }

    @Inject(method = "renderMobRagdoll", at = @At("HEAD"), require = 0, remap = false)
    private static void wf$whose(ClientRagdoll ragdoll, ClientRagdoll.TransformSnapshot snap, PoseStack poseStack, MultiBufferSource buffer,
        int light, float partialTick, double distSq, CallbackInfo ci) {
        WfRagFix.drawing = WfRagFix.npcSize(ragdoll.getMobType(), ragdoll.getScale());
    }

    @Inject(method = "renderMobRagdoll", at = @At("RETURN"), require = 0, remap = false)
    private static void wf$done(CallbackInfo ci) {
        WfRagFix.drawing = 1.0F;
    }

    @Redirect(method = "renderSelfDrawingArmor", at = @At(value = "INVOKE",
        target = "Lcom/mojang/blaze3d/vertex/PoseStack;translate(FFF)V"), require = 0, remap = false)
    private static void wf$size(PoseStack poseStack, float x, float y, float z) {
        float s = WfRagFix.drawing;
        if (s != 1.0F) {
            poseStack.scale(s, s, s);
        }
        poseStack.translate(x, y, z);
    }

    @Redirect(method = "renderSelfDrawingArmor", at = @At(value = "INVOKE",
        target = "Lcom/raiiiden/ragdollified/client/ClientRagdollRenderer;poseHumanoidFromPhysics(Lnet/minecraft/client/model/HumanoidModel;Lcom/raiiiden/ragdollified/RagdollTransform;Lcom/raiiiden/ragdollified/RagdollTransform;Lcom/raiiiden/ragdollified/RagdollTransform;Lcom/raiiiden/ragdollified/RagdollTransform;Lcom/raiiiden/ragdollified/RagdollTransform;Lcom/raiiiden/ragdollified/RagdollTransform;)V"),
        require = 0, remap = false)
    private static void wf$parts(HumanoidModel<?> model, RagdollTransform torso, RagdollTransform head, RagdollTransform larm,
        RagdollTransform rarm, RagdollTransform lleg, RagdollTransform rleg) {
        float s = WfRagFix.drawing;
        if (s != 1.0F) {
            head = wf$out(torso, head, s);
            larm = wf$out(torso, larm, s);
            rarm = wf$out(torso, rarm, s);
            lleg = wf$out(torso, lleg, s);
            rleg = wf$out(torso, rleg, s);
        }
        poseHumanoidFromPhysics(model, torso, head, larm, rarm, lleg, rleg);
    }

    private static RagdollTransform wf$out(RagdollTransform torso, RagdollTransform part, float s) {
        return part == null || torso == null ? part : new RagdollTransform(part.partId,
            torso.position.x + (part.position.x - torso.position.x) / s,
            torso.position.y + (part.position.y - torso.position.y) / s,
            torso.position.z + (part.position.z - torso.position.z) / s,
            part.rotation.x, part.rotation.y, part.rotation.z, part.rotation.w);
    }
}

package wf.tweaks.mixin.ragfix;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import com.raiiiden.ragdollified.MobModelHelper;
import com.raiiiden.ragdollified.RagdollTransform;
import com.raiiiden.ragdollified.client.ClientRagdoll;
import com.raiiiden.ragdollified.client.ClientRagdollRenderer;
import java.util.List;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.ragfix.client.WfRagLook;

/** Draws the pictures a mob wears over its own (weapon, markings, armour) on its measured ragdoll too; see WfRagLook.over. */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdollRenderer", remap = false)
public abstract class RagOverMixin {
    @Shadow(remap = false)
    private static void renderGeneric(ClientRagdoll ragdoll, PoseStack ps, VertexConsumer vc, int light, RagdollTransform torso) {
        throw new AssertionError();
    }

    @Inject(method = "renderMobModel", at = @At("RETURN"), require = 0, remap = false)
    private static void wf$over(ClientRagdoll ragdoll, MobModelHelper.ModelType modelType, String mobType, ResourceLocation texture, PoseStack pose,
                                MultiBufferSource buffer, VertexConsumer vc, int light, RagdollTransform torso, RagdollTransform head, RagdollTransform larm,
                                RagdollTransform rarm, RagdollTransform lleg, RagdollTransform rleg, @org.spongepowered.asm.mixin.injection.Coerce Object scale,
                                CallbackInfoReturnable<Object> cir) {
        if (modelType != MobModelHelper.ModelType.GENERIC) {
            return;
        }
        List<RenderType> over = WfRagLook.over(ragdoll.getOriginalEntityId());
        for (int i = 0; i < over.size(); i++) {
            renderGeneric(ragdoll, pose, buffer.getBuffer(over.get(i)), light, torso);
        }
    }
}

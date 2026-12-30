package wf.tweaks.mixin.ragfix;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import com.raiiiden.ragdollified.MobModelHelper;
import com.raiiiden.ragdollified.RagdollTransform;
import com.raiiiden.ragdollified.client.ClientRagdoll;
import java.util.List;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wf.tweaks.ragfix.client.WfRagLook;

/**
 * Draws the pictures a mob wears over its own (weapon, markings, armour) on its measured ragdoll too; see WfRagLook.over.
 * A redirect, because it may name just the first parameters of the method around it: the last one is of a private type.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdollRenderer", remap = false)
public abstract class RagOverMixin {
    @Shadow(remap = false)
    private static void renderGeneric(ClientRagdoll ragdoll, PoseStack ps, VertexConsumer vc, int light, RagdollTransform torso) {
        throw new AssertionError();
    }

    @Redirect(method = "renderMobModel", at = @At(value = "INVOKE",
        target = "Lcom/raiiiden/ragdollified/client/ClientRagdollRenderer;renderGeneric(Lcom/raiiiden/ragdollified/client/ClientRagdoll;Lcom/mojang/blaze3d/vertex/PoseStack;Lcom/mojang/blaze3d/vertex/VertexConsumer;ILcom/raiiiden/ragdollified/RagdollTransform;)V"),
        require = 0, remap = false)
    private static void wf$over(ClientRagdoll ragdoll, PoseStack ps, VertexConsumer vc, int light, RagdollTransform torso,
                                ClientRagdoll outer, MobModelHelper.ModelType type, String mobType, ResourceLocation texture, PoseStack pose, MultiBufferSource buffer) {
        renderGeneric(ragdoll, ps, vc, light, torso);
        List<RenderType> over = WfRagLook.over(ragdoll.getOriginalEntityId());
        for (int i = 0; i < over.size(); i++) {
            renderGeneric(ragdoll, ps, buffer.getBuffer(over.get(i)), light, torso);
        }
    }
}

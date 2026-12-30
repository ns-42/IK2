package wf.handson.mixin;

import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.player.AbstractClientPlayer;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.entity.player.PlayerRenderer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wf.handson.OwnArms;

/** The arm Hands On Extras draws under a bucket being emptied; the bucket stays. */
@Pseudo
@Mixin(targets = "com.handsonextras.client.PailRig", remap = false)
abstract class ExtrasPailMixin {
    @Redirect(method = "paint", remap = false,
        at = @At(value = "INVOKE", remap = false, target = "Lnet/minecraft/client/renderer/entity/player/PlayerRenderer;renderRightHand(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/MultiBufferSource;ILnet/minecraft/client/player/AbstractClientPlayer;)V"))
    private void wfhandson$right(PlayerRenderer renderer, PoseStack pose, MultiBufferSource buffers, int light, AbstractClientPlayer player) {
        if (!OwnArms.pointerInstead()) renderer.renderRightHand(pose, buffers, light, player);
    }
}

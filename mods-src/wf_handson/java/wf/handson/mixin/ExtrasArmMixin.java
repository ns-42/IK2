package wf.handson.mixin;

import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.player.AbstractClientPlayer;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.entity.player.PlayerRenderer;
import org.lwjgl.glfw.GLFW;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.OwnArms;

/**
 * Hands On Extras puts the mouse pointer away at a station and draws your arm in its place, with a dot at the fingertip.
 * With the arms hidden the pointer stays and neither is drawn; what the hand holds (the hammer at the anvil) still is.
 */
@Pseudo
@Mixin(targets = "com.handsonextras.client.HandCursor", remap = false)
abstract class ExtrasArmMixin {
    @Redirect(method = "l1ll(Lnet/neoforged/neoforge/client/event/ScreenEvent$Render$Post;)V", remap = false,
        at = @At(value = "INVOKE", target = "Lorg/lwjgl/glfw/GLFW;glfwSetInputMode(JII)V", remap = false))
    private static void wfhandson$pointer(long window, int mode, int value) {
        if (value == GLFW.GLFW_CURSOR_HIDDEN && OwnArms.keepsPointer()) value = GLFW.GLFW_CURSOR_NORMAL;
        GLFW.glfwSetInputMode(window, mode, value);
    }

    @Redirect(method = "arm(Lnet/minecraft/client/gui/GuiGraphics;Lnet/minecraft/client/Minecraft;FFZF)V", remap = false,
        at = @At(value = "INVOKE", remap = false, target = "Lnet/minecraft/client/renderer/entity/player/PlayerRenderer;renderRightHand(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/MultiBufferSource;ILnet/minecraft/client/player/AbstractClientPlayer;)V"))
    private static void wfhandson$right(PlayerRenderer renderer, PoseStack pose, MultiBufferSource buffers, int light, AbstractClientPlayer player) {
        if (!OwnArms.pointerInstead()) renderer.renderRightHand(pose, buffers, light, player);
    }

    @Redirect(method = "arm(Lnet/minecraft/client/gui/GuiGraphics;Lnet/minecraft/client/Minecraft;FFZF)V", remap = false,
        at = @At(value = "INVOKE", remap = false, target = "Lnet/minecraft/client/renderer/entity/player/PlayerRenderer;renderLeftHand(Lcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/MultiBufferSource;ILnet/minecraft/client/player/AbstractClientPlayer;)V"))
    private static void wfhandson$left(PlayerRenderer renderer, PoseStack pose, MultiBufferSource buffers, int light, AbstractClientPlayer player) {
        if (!OwnArms.pointerInstead()) renderer.renderLeftHand(pose, buffers, light, player);
    }

    @Inject(method = "lIIIl(Lnet/minecraft/client/gui/GuiGraphics;II)V", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$noDot(GuiGraphics graphics, int x, int y, CallbackInfo ci) {
        if (OwnArms.pointerInstead()) ci.cancel();
    }
}

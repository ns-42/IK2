package wf.handson.mixin;

import com.mojang.blaze3d.vertex.PoseStack;
import com.pockyl.diegesis.api.scene.SlotBinding;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.Lying;

/** Every item in a station's slot is drawn here; one that would sink into the table is drawn higher. */
@Pseudo
@Mixin(targets = "com.pockyl.diegesis.impl.client.render.SceneRenderer", remap = false)
abstract class LyingMixin {
    private static final String WFHANDSON$DRAW = "renderSlotItem(Lnet/minecraft/world/item/ItemStack;Lcom/pockyl/diegesis/api/scene/SlotBinding$ItemDisplay;FIFLcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/MultiBufferSource;ILnet/minecraft/client/multiplayer/ClientLevel;Z)V";

    @Inject(method = WFHANDSON$DRAW, at = @At("HEAD"), remap = false)
    private static void wfhandson$up(ItemStack stack, SlotBinding.ItemDisplay display, float size, int index, float age, PoseStack poseStack,
            MultiBufferSource buffers, int light, ClientLevel level, boolean solid, CallbackInfo ci) {
        poseStack.pushPose();
        float lift = Lying.lift(stack, display, size, level);
        if (lift > 0.0F) poseStack.translate(0.0F, lift, 0.0F);
    }

    @Inject(method = WFHANDSON$DRAW, at = @At("RETURN"), remap = false)
    private static void wfhandson$down(ItemStack stack, SlotBinding.ItemDisplay display, float size, int index, float age, PoseStack poseStack,
            MultiBufferSource buffers, int light, ClientLevel level, boolean solid, CallbackInfo ci) {
        poseStack.popPose();
    }
}

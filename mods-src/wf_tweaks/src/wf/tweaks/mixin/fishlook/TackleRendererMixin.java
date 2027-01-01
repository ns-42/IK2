package wf.tweaks.mixin.fishlook;

import com.mojang.blaze3d.vertex.PoseStack;
import com.pockyl.handson_fishing.tackle.TackleEntity;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.world.entity.Entity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.fishlook.FishLooks;

/** Remembers how the fish on the hook looks while it is still in the water. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_fishing.client.rod.TackleRenderer", remap = false)
public abstract class TackleRendererMixin {
    @Inject(method = "render(Lcom/pockyl/handson_fishing/tackle/TackleEntity;FFLcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/MultiBufferSource;I)V",
        at = @At("HEAD"), require = 0, remap = false)
    private void wf$see(TackleEntity bobber, float yaw, float partial, PoseStack pose, MultiBufferSource buffers, int light, CallbackInfo ci) {
        Entity fish = bobber.fish();
        if (fish != null) FishLooks.see(bobber.getId(), fish, bobber.tickCount);
    }
}

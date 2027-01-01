package wf.tweaks.mixin.fishlook;

import com.mojang.blaze3d.vertex.PoseStack;
import com.pockyl.handson_fishing.client.rod.HungFish;
import com.wdiscute.starcatcher.fish.Rarity;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.fishlook.FishLooks;

/** Starcatcher's 3D fish (hand, plaque, aquarium): the same species as on the line, each in its own skin. Golden ones stay as they are. */
@Pseudo
@Mixin(targets = "com.wdiscute.starcatcher.fishentity.FishRenderer", remap = false)
public abstract class FishRendererMixin {
    @Inject(method = "renderFishFromItem", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$species(ItemStack stack, MultiBufferSource buffers, PoseStack pose, int light, int overlay, float swim, CallbackInfo ci) {
        if (!Rarity.isGolden(stack) && FishLooks.held(stack.getItem(), buffers, pose, light, swim, HungFish::standIn)) ci.cancel();
    }

    @Inject(method = "getGoldRendertype", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$skin(ResourceLocation texture, EntityModel<?> model, ItemStack stack, CallbackInfoReturnable<RenderType> cir) {
        ResourceLocation own = Rarity.isGolden(stack) ? null : FishLooks.skin(stack.getItem());
        if (own != null) cir.setReturnValue(model.renderType(own));
    }
}

package wf.steelstorage.mixin;

import net.minecraft.client.resources.model.Material;
import net.minecraft.world.level.block.Block;
import net.p3pp3rf1y.sophisticatedstorage.client.render.ShulkerBoxRenderer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.SteelClient;
import wf.steelstorage.WfSteelStorage;

@Mixin(value = ShulkerBoxRenderer.class, remap = false)
abstract class ShulkerTierMixin {
    @Inject(method = "getTierMaterial", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfsteel$tier(Block block, CallbackInfoReturnable<Material> cir) {
        if (block == WfSteelStorage.SHULKER.get()) cir.setReturnValue(SteelClient.SHULKER);
    }
}

package wf.steelstorage.mixin;

import net.minecraft.client.resources.model.Material;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.properties.ChestType;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.SteelClient;
import wf.steelstorage.WfSteelStorage;

@Mixin(targets = "net.p3pp3rf1y.sophisticatedstorage.client.render.ChestRenderer$ChestSubRenderer", remap = false)
abstract class ChestTierMixin {
    @Shadow @Final private ChestType chestType;

    @Inject(method = "getTierMaterial", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfsteel$tier(Block block, CallbackInfoReturnable<Material> cir) {
        if (block == WfSteelStorage.CHEST.get())
            cir.setReturnValue(chestType == ChestType.LEFT ? SteelClient.CHEST_LEFT : chestType == ChestType.RIGHT ? SteelClient.CHEST_RIGHT : SteelClient.CHEST);
    }
}

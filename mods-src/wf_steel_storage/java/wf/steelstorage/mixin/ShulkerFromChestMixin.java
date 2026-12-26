package wf.steelstorage.mixin;

import net.minecraft.world.item.ItemStack;
import net.p3pp3rf1y.sophisticatedstorage.crafting.ShulkerBoxFromChestRecipe;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.WfSteelStorage;

@Mixin(value = ShulkerBoxFromChestRecipe.class, remap = false)
abstract class ShulkerFromChestMixin {
    @Inject(method = "tiersMatch", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfsteel$match(ItemStack chest, ItemStack shulker, CallbackInfoReturnable<Boolean> cir) {
        if (chest.is(WfSteelStorage.CHEST_ITEM.get())) cir.setReturnValue(shulker.is(WfSteelStorage.SHULKER_ITEM.get()));
    }
}

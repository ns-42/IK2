package wf.steelstorage.mixin;

import java.util.Map;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.p3pp3rf1y.sophisticatedstorage.compat.recipeviewers.common.DyeRecipesMaker;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.WfSteelStorage;

/** JEI shows how to dye steel storages: the gold ones' examples, in steel. */
@Mixin(value = DyeRecipesMaker.class, remap = false)
abstract class StorageDyesMixin {
    @Inject(method = "getDyeableItems", at = @At("RETURN"), remap = false)
    private static void wfsteel$add(CallbackInfoReturnable<Map<Item, ItemStack[]>> cir) {
        for (WfSteelStorage.Step step : WfSteelStorage.STORAGES) {
            ItemStack[] gold = cir.getReturnValue().get(step.gold().get().asItem());
            if (gold == null) continue;
            ItemStack[] steel = new ItemStack[gold.length];
            for (int i = 0; i < gold.length; i++) steel[i] = gold[i].transmuteCopy(step.steel().get());
            cir.getReturnValue().put(step.steel().get().asItem(), steel);
        }
    }
}

package wf.steelstorage.mixin;

import java.util.ArrayList;
import java.util.List;
import net.minecraft.world.item.Item;
import net.p3pp3rf1y.sophisticatedbackpacks.compat.recipeviewers.common.DyeRecipesMaker;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.WfSteelStorage;

/** JEI shows how to dye a steel backpack. */
@Mixin(value = DyeRecipesMaker.class, remap = false)
abstract class BackpackDyesMixin {
    @Inject(method = "getBackpackItems", at = @At("RETURN"), cancellable = true, remap = false)
    private static void wfsteel$add(CallbackInfoReturnable<List<Item>> cir) {
        List<Item> all = new ArrayList<>(cir.getReturnValue());
        all.add(WfSteelStorage.BACKPACK.get());
        cir.setReturnValue(all);
    }
}

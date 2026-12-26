package wf.steelstorage.mixin;

import java.util.Map;
import net.minecraft.world.item.Item;
import net.p3pp3rf1y.sophisticatedbackpacks.compat.recipeviewers.common.subtypes.SubtypeInterpreters;
import net.p3pp3rf1y.sophisticatedbackpacks.init.ModItems;
import net.p3pp3rf1y.sophisticatedcore.compat.recipeviewers.common.subtypes.PropertyBasedSubtypeInterpreter;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.WfSteelStorage;

@Mixin(value = SubtypeInterpreters.class, remap = false)
abstract class BackpackSubtypesMixin {
    @Inject(method = "getSubtypeInterpreters", at = @At("RETURN"), remap = false)
    private static void wfsteel$add(CallbackInfoReturnable<Map<Item, PropertyBasedSubtypeInterpreter>> cir) {
        PropertyBasedSubtypeInterpreter as = cir.getReturnValue().get(ModItems.GOLD_BACKPACK.get());
        if (as != null) cir.getReturnValue().put(WfSteelStorage.BACKPACK.get(), as);
    }
}

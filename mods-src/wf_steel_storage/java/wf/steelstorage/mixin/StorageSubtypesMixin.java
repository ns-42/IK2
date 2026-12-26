package wf.steelstorage.mixin;

import java.util.Map;
import net.minecraft.world.item.BlockItem;
import net.p3pp3rf1y.sophisticatedcore.compat.recipeviewers.common.subtypes.PropertyBasedSubtypeInterpreter;
import net.p3pp3rf1y.sophisticatedstorage.compat.recipeviewers.common.subtypes.SubtypeInterpreters;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.WfSteelStorage;

/** JEI keeps the woods and dyes of steel storages apart, as for the other tiers. */
@Mixin(value = SubtypeInterpreters.class, remap = false)
abstract class StorageSubtypesMixin {
    @Inject(method = "getSubtypeInterpreters", at = @At("RETURN"), remap = false)
    private static void wfsteel$add(CallbackInfoReturnable<Map<BlockItem, PropertyBasedSubtypeInterpreter>> cir) {
        for (WfSteelStorage.Step step : WfSteelStorage.STORAGES) {
            PropertyBasedSubtypeInterpreter as = cir.getReturnValue().get(step.gold().get().asItem());
            if (as != null) cir.getReturnValue().put((BlockItem) step.steel().get().asItem(), as);
        }
    }
}

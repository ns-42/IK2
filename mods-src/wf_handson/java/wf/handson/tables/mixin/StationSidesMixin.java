package wf.handson.tables.mixin;

import java.util.Map;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.neoforged.neoforge.items.IItemHandler;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.tables.Tables;

/** A table beside the crafting station is no chest: it has a tab instead. */
@Pseudo
@Mixin(targets = "com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu", remap = false)
abstract class StationSidesMixin {
    @Inject(method = "findSideHandlers", at = @At("RETURN"), remap = false)
    private static void wfhandson$noTables(Level level, BlockPos pos, Player player, CallbackInfoReturnable<Map<Direction, IItemHandler>> cir) {
        cir.getReturnValue().keySet().removeIf(to -> Tables.table(level, pos.relative(to)));
    }
}

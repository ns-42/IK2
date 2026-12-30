package wf.handson.tables.mixin;

import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import slimeknights.tconstruct.tables.block.ITabbedBlock;
import wf.handson.tables.Tables;

/** The crafting station is one of Tinkers' tables: it gets a tab in their windows and opens from it. */
@Pseudo
@Mixin(targets = {"com.leclowndu93150.craftingstationjei.block.CraftingStationBlock",
    "com.leclowndu93150.craftingstationjei.block.CraftingStationSlabBlock"}, remap = false)
public abstract class StationBlockMixin implements ITabbedBlock {
    @Override
    public boolean openGui(Player player, Level level, BlockPos pos) {
        return Tables.open(player, level, pos);
    }
}

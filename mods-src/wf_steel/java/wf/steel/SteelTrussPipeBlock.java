package wf.steel;

import com.kipti.bnb.content.decoration.truss.TrussFluidPipeBlock;
import com.simibubi.create.AllBlocks;
import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.LevelReader;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.HitResult;

/** The Bits 'n' Bobs truss pipe with a steel truss round it; block entity, flow, wrenching and drops are theirs. */
public class SteelTrussPipeBlock extends TrussFluidPipeBlock {
    public SteelTrussPipeBlock(Properties p) { super(p); }

    @Override
    public ItemStack getCloneItemStack(BlockState state, HitResult target, LevelReader level, BlockPos pos, Player player) {
        if (target instanceof BlockHitResult hit && hit.getDirection().getAxis() != state.getValue(AXIS)) return WfSteel.TRUSS.asStack();
        return AllBlocks.FLUID_PIPE.asStack();
    }
}

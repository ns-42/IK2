package wf.bronze;

import com.kipti.bnb.content.decoration.dyeable.DyeableTransitionHelper;
import com.simibubi.create.AllBlocks;
import com.simibubi.create.content.fluids.FluidTransportBehaviour;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.Direction.Axis;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.PipeBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;

/** Used on a fluid pipe the bronze truss goes round it, as the iron one does (after Bits 'n' Bobs' TrussBlockItem, MIT). */
public class BronzeTrussItem extends BlockItem {
    public BronzeTrussItem(Block block, Properties p) { super(block, p); }

    @Override
    public InteractionResult useOn(UseOnContext c) {
        Level level = c.getLevel();
        BlockPos pos = c.getClickedPos();
        BlockState pipe = level.getBlockState(pos);
        if (WfBronze.TRUSS_PIPE == null || !AllBlocks.FLUID_PIPE.has(pipe)) return super.useOn(c);
        FluidTransportBehaviour.cacheFlows(level, pos);
        DyeableTransitionHelper.saveCurrentDye(level, pos);
        BlockState truss = WfBronze.TRUSS_PIPE.getDefaultState().setValue(BronzeTrussPipeBlock.AXIS, axis(pipe, c.getClickedFace()))
            .setValue(BlockStateProperties.WATERLOGGED, pipe.getValue(BlockStateProperties.WATERLOGGED));
        level.setBlockAndUpdate(pos, truss);
        DyeableTransitionHelper.applyPreviousDye(level, pos);
        FluidTransportBehaviour.loadFlows(level, pos);
        level.playSound(c.getPlayer(), pos, truss.getSoundType(level, pos, c.getPlayer()).getPlaceSound(), SoundSource.BLOCKS, 0.5F, 1.25F);
        return InteractionResult.SUCCESS;
    }

    private static Axis axis(BlockState pipe, Direction face) {
        Axis one = null;
        for (Direction d : Direction.values()) {
            if (!pipe.getValue(PipeBlock.PROPERTY_BY_DIRECTION.get(d))) continue;
            if (one == null) one = d.getAxis();
            else if (one != d.getAxis()) return face.getAxis();
        }
        return one == null ? face.getAxis() : one;
    }
}

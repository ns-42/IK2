package wf.tweaks.pipes;

import com.github.talrey.createdeco.BlockRegistry;
import com.github.talrey.createdeco.blocks.encased.CatwalkEncasedGlassPipeBlock;
import com.github.talrey.createdeco.blocks.encased.CatwalkEncasedPipeBlock;
import com.github.talrey.createdeco.blocks.encased.SupportEncasedPipeBlock;
import com.simibubi.create.content.decoration.encasing.EncasedBlock;
import com.simibubi.create.content.decoration.encasing.EncasingRegistry;
import com.simibubi.create.content.equipment.wrench.IWrenchable;
import com.simibubi.create.content.fluids.FluidTransportBehaviour;
import com.simibubi.create.content.fluids.pipes.FluidPipeBlock;
import com.simibubi.create.content.fluids.pipes.GlassFluidPipeBlock;
import com.simibubi.create.content.schematics.requirement.ItemRequirement;
import com.tterrag.registrate.util.entry.BlockEntry;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;

/**
 * Everything that names a Create Deco class. Only loaded through WfCatwalkPipes.deco() or from a mixin into Deco itself.
 * The three "take the casing off" methods below do what Deco's own onSneakWrenched does (casing back to the player, flows
 * kept across the block change, remove sound), with the remembered pipe in the place of Create's copper one.
 */
public final class Deco {
    private Deco() {
    }

    static boolean encased(Block b) {
        return b instanceof CatwalkEncasedPipeBlock || b instanceof CatwalkEncasedGlassPipeBlock || b instanceof SupportEncasedPipeBlock;
    }

    /** the catwalk-with-pipe block of a metal, or null (a metal nobody registered one for) */
    public static CatwalkEncasedPipeBlock catwalkPipe(String metal) {
        BlockEntry<CatwalkEncasedPipeBlock> e = BlockRegistry.CATWALK_PIPE_ENCASING.get(metal);
        return e == null ? null : e.get();
    }

    public static SupportEncasedPipeBlock supportPipe(String metal) {
        BlockEntry<SupportEncasedPipeBlock> e = BlockRegistry.SUPPORT_PIPE_ENCASING.get(metal);
        return e == null ? null : e.get();
    }

    private static void casingBack(Block encased, Player player) {
        if (player != null && !player.isCreative() && encased instanceof EncasedBlock eb) {
            player.getInventory().placeItemBackInInventory(new ItemStack(eb.getCasing()));
        }
    }

    private static InteractionResult uncase(Level level, BlockPos pos, BlockState freed) {
        FluidTransportBehaviour.cacheFlows(level, pos);
        level.setBlockAndUpdate(pos, freed);
        FluidTransportBehaviour.loadFlows(level, pos);
        IWrenchable.playRemoveSound(level, pos);
        return InteractionResult.SUCCESS;
    }

    /** catwalk with a plain pipe: the pipe stays, joined to its neighbours as a freshly placed one would be */
    public static InteractionResult uncaseCatwalk(Block encased, Block pipe, UseOnContext context) {
        Level level = context.getLevel();
        if (level.isClientSide) return InteractionResult.SUCCESS;
        casingBack(encased, context.getPlayer());
        BlockPos pos = context.getClickedPos();
        return uncase(level, pos, Block.updateFromNeighbourShapes(pipe.defaultBlockState(), level, pos));
    }

    /** catwalk with a window pipe: the pipe's own window form along the same axis */
    public static InteractionResult uncaseCatwalkGlass(Block encased, Block pipe, BlockState state, UseOnContext context) {
        Level level = context.getLevel();
        if (level.isClientSide) return InteractionResult.SUCCESS;
        casingBack(encased, context.getPlayer());
        Direction.Axis axis = state.getValue(GlassFluidPipeBlock.AXIS);
        Block glass = WfCatwalkPipes.glassOf(pipe);
        BlockState freed = glass != null ? glass.defaultBlockState().setValue(GlassFluidPipeBlock.AXIS, axis)
            : ((FluidPipeBlock) pipe).getAxisState(axis);
        return uncase(level, context.getClickedPos(), freed);
    }

    /** support with a pipe through it: straight pipe along the support, its window form if the window was open */
    public static InteractionResult uncaseSupport(Block encased, Block pipe, BlockState state, UseOnContext context) {
        Level level = context.getLevel();
        if (!(level instanceof ServerLevel)) return InteractionResult.SUCCESS;
        casingBack(encased, context.getPlayer());
        Direction.Axis axis = state.getValue(SupportEncasedPipeBlock.FACING).getAxis();
        Block glass = state.getValue(SupportEncasedPipeBlock.WINDOW) ? WfCatwalkPipes.glassOf(pipe) : null;
        BlockState freed = glass != null ? glass.defaultBlockState().setValue(GlassFluidPipeBlock.AXIS, axis)
            : ((FluidPipeBlock) pipe).getAxisState(axis);
        return uncase(level, context.getClickedPos(), freed);
    }

    /** what a schematic needs for this block: the casing and the remembered pipe */
    public static ItemRequirement required(Block encased, Block pipe, BlockEntity be) {
        ItemRequirement casing = encased instanceof EncasedBlock eb ? ItemRequirement.of(eb.getCasing().defaultBlockState(), be) : ItemRequirement.NONE;
        return casing.union(ItemRequirement.of(pipe.defaultBlockState(), be));
    }

    private static volatile List<Block> casings;

    /** Deco's catwalk and support casings for a pipe: what Create looks up when a placed pipe is clicked with a casing item */
    public static List<Block> withDecoCasings(List<Block> own) {
        List<Block> c = casings;
        if (c == null) {
            c = new ArrayList<>();
            for (Block b : EncasingRegistry.getVariants(com.simibubi.create.AllBlocks.FLUID_PIPE.get())) {
                if (b instanceof CatwalkEncasedPipeBlock || b instanceof SupportEncasedPipeBlock) c.add(b);
            }
            if (c.isEmpty()) return own;   // too early: nothing registered yet, ask again next time
            casings = c;
        }
        List<Block> all = new ArrayList<>(own.size() + c.size());
        all.addAll(own);
        for (Block b : c) if (!all.contains(b)) all.add(b);
        return all;
    }
}

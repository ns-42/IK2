package wf.tweaks.mixin.pipes;

import com.simibubi.create.content.fluids.pipes.AxisPipeBlock;
import net.minecraft.core.BlockPos;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.ItemInteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.LevelReader;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.HitResult;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.WfCatwalkPipes;

/**
 * Two things Deco's catwalk with a window pipe inherits from Create's glass pipe. Both only act on Deco's block, and only
 * when another pipe is remembered in it.
 */
@Mixin(value = AxisPipeBlock.class, remap = false)
public abstract class AxisPipeBlockMixin {
    /* pick block: Create answers with its copper pipe */
    @Inject(method = "getCloneItemStack", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$pick(BlockState state, HitResult target, LevelReader level, BlockPos pos, Player player,
                         CallbackInfoReturnable<ItemStack> cir) {
        if (!WfCatwalkPipes.encased(state.getBlock())) return;
        Block pipe = WfCatwalkPipes.pipeAt(level, pos);
        if (pipe != null && pipe.asItem() != Items.AIR) cir.setReturnValue(new ItemStack(pipe));
    }

    /* copper casing on it: Create would turn the whole block into ITS encased copper pipe, and the pipe inside would be gone */
    @Inject(method = "useItemOn", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$noCopperCasing(ItemStack stack, BlockState state, Level level, BlockPos pos, Player player, InteractionHand hand,
                                   BlockHitResult hit, CallbackInfoReturnable<ItemInteractionResult> cir) {
        if (!WfCatwalkPipes.encased(state.getBlock())) return;
        if (WfCatwalkPipes.pipeAt(level, pos) != null) cir.setReturnValue(ItemInteractionResult.PASS_TO_DEFAULT_BLOCK_INTERACTION);
    }
}

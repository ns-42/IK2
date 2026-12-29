package wf.tweaks.mixin.pipes;

import net.minecraft.core.BlockPos;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.LevelReader;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.WfCatwalkPipes;

/** Pick block on a catwalk or support with another pipe inside: that pipe. (The window catwalk goes through AxisPipeBlockMixin.) */
@Mixin(value = Block.class, remap = false)
public abstract class BlockCloneMixin {
    @Inject(method = "getCloneItemStack", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$pick(LevelReader level, BlockPos pos, BlockState state, CallbackInfoReturnable<ItemStack> cir) {
        if (!WfCatwalkPipes.encased(state.getBlock())) return;
        Block pipe = WfCatwalkPipes.pipeAt(level, pos);
        if (pipe != null && pipe.asItem() != Items.AIR) cir.setReturnValue(new ItemStack(pipe));
    }
}

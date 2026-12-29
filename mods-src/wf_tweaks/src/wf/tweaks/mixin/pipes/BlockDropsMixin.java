package wf.tweaks.mixin.pipes;

import java.util.List;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.loot.LootParams;
import net.minecraft.world.level.storage.loot.parameters.LootContextParams;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.WfCatwalkPipes;

/**
 * Breaking a catwalk or support with another pipe inside drops that pipe. The loot tables stay as they are (Deco's, and the
 * pack's wf_deco_catwalk_drops fix): only the copper pipe they name is swapped in the finished list.
 */
@Mixin(value = BlockBehaviour.class, remap = false)
public abstract class BlockDropsMixin {
    @Inject(method = "getDrops", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$pipeDrop(BlockState state, LootParams.Builder params, CallbackInfoReturnable<List<ItemStack>> cir) {
        if (!WfCatwalkPipes.encased(state.getBlock())) return;
        List<ItemStack> out = WfCatwalkPipes.swapDrops(cir.getReturnValue(), params.getOptionalParameter(LootContextParams.BLOCK_ENTITY));
        if (out != null) cir.setReturnValue(out);
    }
}

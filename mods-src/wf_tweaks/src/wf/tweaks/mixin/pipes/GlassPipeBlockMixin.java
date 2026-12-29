package wf.tweaks.mixin.pipes;

import com.simibubi.create.content.fluids.pipes.GlassFluidPipeBlock;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.WfCatwalkPipes;

/**
 * Wrench on Deco's catwalk with a window pipe = window off. Deco inherits that from Create's glass pipe, which swaps the
 * block (new block entity) on both sides: the remembered pipe is carried over. Only acts on Deco's block.
 */
@Mixin(value = GlassFluidPipeBlock.class, remap = false)
public abstract class GlassPipeBlockMixin {
    @Inject(method = "onWrenched", at = @At("HEAD"), remap = false, require = 0)
    private void wf$windowOff(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        if (!WfCatwalkPipes.encased((Block) (Object) this)) return;
        WfCatwalkPipes.CARRY.set(WfCatwalkPipes.idAt(context.getLevel(), context.getClickedPos()));
    }

    @Inject(method = "onWrenched", at = @At("RETURN"), remap = false, require = 0)
    private void wf$windowOffDone(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        if (!WfCatwalkPipes.encased((Block) (Object) this)) return;
        WfCatwalkPipes.store(context.getLevel(), context.getClickedPos(), WfCatwalkPipes.take());
    }
}

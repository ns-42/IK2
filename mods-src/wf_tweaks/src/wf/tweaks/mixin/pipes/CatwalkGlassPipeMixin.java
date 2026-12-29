package wf.tweaks.mixin.pipes;

import com.github.talrey.createdeco.blocks.encased.CatwalkEncasedGlassPipeBlock;
import com.simibubi.create.content.schematics.requirement.ItemRequirement;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.Deco;
import wf.tweaks.pipes.WfCatwalkPipes;

/** Deco's catwalk with a window pipe inside: hand the remembered pipe back (its own window form). The wrench toggle back to
 *  the plain form is Create's GlassFluidPipeBlock.onWrenched: see GlassPipeBlockMixin. */
@Mixin(value = CatwalkEncasedGlassPipeBlock.class, remap = false)
public abstract class CatwalkGlassPipeMixin {
    @Inject(method = "onSneakWrenched", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$uncase(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        Block pipe = WfCatwalkPipes.pipeAt(context.getLevel(), context.getClickedPos());
        if (pipe != null) cir.setReturnValue(Deco.uncaseCatwalkGlass((Block) (Object) this, pipe, state, context));
    }

    @Inject(method = "getRequiredItems", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$required(BlockState state, BlockEntity be, CallbackInfoReturnable<ItemRequirement> cir) {
        Block pipe = WfCatwalkPipes.pipe(WfCatwalkPipes.idOf(be));
        if (pipe != null) cir.setReturnValue(Deco.required((Block) (Object) this, pipe, be));
    }
}

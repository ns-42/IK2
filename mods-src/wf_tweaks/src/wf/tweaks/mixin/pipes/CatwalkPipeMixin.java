package wf.tweaks.mixin.pipes;

import com.github.talrey.createdeco.blocks.encased.CatwalkEncasedPipeBlock;
import com.simibubi.create.content.schematics.requirement.ItemRequirement;
import net.minecraft.core.BlockPos;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.Deco;
import wf.tweaks.pipes.WfCatwalkPipes;

/** Deco's catwalk with a pipe inside: remember which pipe went in, keep it across the window toggle, hand that pipe back. */
@Mixin(value = CatwalkEncasedPipeBlock.class, remap = false)
public abstract class CatwalkPipeMixin {
    /* Going in. Two ways lead here: the catwalk was clicked with the pipe (state = the catwalk, the pipe is the held item) or
       a placed pipe was clicked with the catwalk (state = the pipe). Found at the start, because Deco uses the held item up. */
    @Inject(method = "handleEncasing", at = @At("HEAD"), remap = false, require = 0)
    private void wf$which(BlockState state, Level level, BlockPos pos, ItemStack held, Player player, InteractionHand hand,
                          BlockHitResult ray, CallbackInfo ci) {
        Block pipe = WfCatwalkPipes.isOther(state.getBlock()) ? state.getBlock() : WfCatwalkPipes.fromStack(held);
        WfCatwalkPipes.CARRY.set(pipe == null ? null : net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(pipe).toString());
    }

    @Inject(method = "handleEncasing", at = @At("RETURN"), remap = false, require = 0)
    private void wf$remember(BlockState state, Level level, BlockPos pos, ItemStack held, Player player, InteractionHand hand,
                             BlockHitResult ray, CallbackInfo ci) {
        WfCatwalkPipes.store(level, pos, WfCatwalkPipes.take());
    }

    /* Wrench = window on. The block is swapped for the window one (new block entity), so the pipe is carried over.
       A pipe that has no window form of its own keeps its plain look: no toggle. */
    @Inject(method = "onWrenched", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$windowOn(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        String id = WfCatwalkPipes.idAt(context.getLevel(), context.getClickedPos());
        WfCatwalkPipes.CARRY.set(id);
        Block pipe = WfCatwalkPipes.pipe(id);
        if (pipe != null && WfCatwalkPipes.glassOf(pipe) == null) {
            WfCatwalkPipes.CARRY.remove();
            cir.setReturnValue(InteractionResult.PASS);
        }
    }

    @Inject(method = "onWrenched", at = @At("RETURN"), remap = false, require = 0)
    private void wf$windowOnDone(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        WfCatwalkPipes.store(context.getLevel(), context.getClickedPos(), WfCatwalkPipes.take());
    }

    /* Sneak + wrench = catwalk off, pipe stays: the remembered pipe, not Create's copper one. */
    @Inject(method = "onSneakWrenched", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$uncase(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        Block pipe = WfCatwalkPipes.pipeAt(context.getLevel(), context.getClickedPos());
        if (pipe != null) cir.setReturnValue(Deco.uncaseCatwalk((Block) (Object) this, pipe, context));
    }

    @Inject(method = "getRequiredItems", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$required(BlockState state, BlockEntity be, CallbackInfoReturnable<ItemRequirement> cir) {
        Block pipe = WfCatwalkPipes.pipe(WfCatwalkPipes.idOf(be));
        if (pipe != null) cir.setReturnValue(Deco.required((Block) (Object) this, pipe, be));
    }
}

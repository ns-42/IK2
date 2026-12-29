package wf.tweaks.mixin.pipes;

import com.github.talrey.createdeco.blocks.encased.SupportEncasedPipeBlock;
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

/** Deco's support with a pipe through it: remember which pipe went in, hand that pipe back. Its window is a state of the
 *  same block, so the block entity (and with it the pipe) stays through the toggle. */
@Mixin(value = SupportEncasedPipeBlock.class, remap = false)
public abstract class SupportPipeMixin {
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

    /* A pipe without a window form of its own gets no window here either. */
    @Inject(method = "onWrenched", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$window(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        Block pipe = WfCatwalkPipes.pipeAt(context.getLevel(), context.getClickedPos());
        if (pipe != null && !state.getValue(SupportEncasedPipeBlock.WINDOW) && WfCatwalkPipes.glassOf(pipe) == null) {
            cir.setReturnValue(InteractionResult.PASS);
        }
    }

    @Inject(method = "onSneakWrenched", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$uncase(BlockState state, UseOnContext context, CallbackInfoReturnable<InteractionResult> cir) {
        Block pipe = WfCatwalkPipes.pipeAt(context.getLevel(), context.getClickedPos());
        if (pipe != null) cir.setReturnValue(Deco.uncaseSupport((Block) (Object) this, pipe, state, context));
    }

    @Inject(method = "getRequiredItems", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$required(BlockState state, BlockEntity be, CallbackInfoReturnable<ItemRequirement> cir) {
        Block pipe = WfCatwalkPipes.pipe(WfCatwalkPipes.idOf(be));
        if (pipe != null) cir.setReturnValue(Deco.required((Block) (Object) this, pipe, be));
    }
}

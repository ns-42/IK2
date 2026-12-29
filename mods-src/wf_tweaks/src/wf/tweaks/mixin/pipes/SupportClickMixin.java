package wf.tweaks.mixin.pipes;

import com.github.talrey.createdeco.blocks.SupportBlock;
import com.github.talrey.createdeco.blocks.encased.SupportEncasedPipeBlock;
import net.minecraft.core.BlockPos;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.ItemInteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.Deco;
import wf.tweaks.pipes.WfCatwalkPipes;

/** A support clicked with one of the other pipes: as Deco does for the copper pipe. See CatwalkClickMixin. */
@Mixin(value = SupportBlock.class, remap = false)
public abstract class SupportClickMixin {
    @Inject(method = "useItemOn", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$otherPipe(ItemStack stack, BlockState state, Level level, BlockPos pos, Player player, InteractionHand hand,
                              BlockHitResult hit, CallbackInfoReturnable<ItemInteractionResult> cir) {
        // the supports that already hold a shaft or pipe have their own useItemOn; this is only the bare one
        if (player == null || player.isShiftKeyDown() || WfCatwalkPipes.encased(state.getBlock())
            || WfCatwalkPipes.fromStack(stack) == null) return;
        SupportEncasedPipeBlock encased = Deco.supportPipe(((SupportBlock) (Object) this).metal);
        if (encased == null) return;
        encased.handleEncasing(state, level, pos, stack, player, hand, hit);
        cir.setReturnValue(ItemInteractionResult.SUCCESS);
    }
}

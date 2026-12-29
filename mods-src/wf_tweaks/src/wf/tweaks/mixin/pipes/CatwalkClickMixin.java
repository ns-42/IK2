package wf.tweaks.mixin.pipes;

import com.github.talrey.createdeco.blocks.CatwalkBlock;
import com.github.talrey.createdeco.blocks.encased.CatwalkEncasedPipeBlock;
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

/**
 * A catwalk clicked with one of the other pipes: the same thing Deco does for Create's copper pipe (not while sneaking; its
 * catwalk-with-pipe block takes over, with Deco's sound and one item used up outside creative). Which pipe it was is
 * remembered by CatwalkPipeMixin, inside handleEncasing.
 */
@Mixin(value = CatwalkBlock.class, remap = false)
public abstract class CatwalkClickMixin {
    @Inject(method = "useItemOn", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$otherPipe(ItemStack stack, BlockState state, Level level, BlockPos pos, Player player, InteractionHand hand,
                              BlockHitResult hit, CallbackInfoReturnable<ItemInteractionResult> cir) {
        if (player == null || player.isShiftKeyDown() || WfCatwalkPipes.fromStack(stack) == null) return;
        CatwalkEncasedPipeBlock encased = Deco.catwalkPipe(((CatwalkBlock) (Object) this).metal);
        if (encased == null) return;
        encased.handleEncasing(state, level, pos, stack, player, hand, hit);
        cir.setReturnValue(ItemInteractionResult.SUCCESS);
    }
}

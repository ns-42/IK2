package wf.handson.mixin;

import com.pockyl.diegesis.api.client.motion.WorldHooks;
import java.util.function.Predicate;
import net.minecraft.client.player.AbstractClientPlayer;
import net.minecraft.core.BlockPos;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.MoreSwitches;

/**
 * Registers the same two listeners Hands-On Vanilla sets up for levers and buttons (BlockHands.switches) a second time, for
 * the switches wf.handson.MoreSwitches names. Both call the mod's own press(...), so the motion, its sound and its settings
 * are the mod's; nothing about the animation is changed.
 */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.hands.BlockHands", remap = false)
public abstract class MoreSwitchesMixin {
    @Shadow(remap = false)
    private static boolean press(AbstractClientPlayer player, InteractionHand hand, BlockPos pos, BlockState before) {
        throw new AssertionError();
    }

    @Shadow(remap = false)
    static void clicked(BlockPos pos) {
        throw new AssertionError();
    }

    @Shadow(remap = false)
    static boolean answers(AbstractClientPlayer player, BlockPos pos) {
        throw new AssertionError();
    }

    @Shadow(remap = false)
    static void onClick(Predicate<BlockState> which, WorldHooks.BlockUse listener) {
        throw new AssertionError();
    }

    @Inject(method = "switches", at = @At("TAIL"), remap = false, require = 0)
    private static void wfhandson$moreSwitches(CallbackInfo ci) {
        // the own click: at once, as with vanilla's lever
        onClick(MoreSwitches::is, (player, hand, hit, state) -> {
            if (press(player, hand, hit.getBlockPos(), state)) {
                clicked(hit.getBlockPos());
            }
        });
        // somebody else's press, seen as the block changing
        WorldHooks.onPlayerChange(MoreSwitches::pressed, (player, hand, pos, before, now) -> {
            if (!answers(player, pos)) {
                press(player, hand, pos, before);
            }
        });
    }
}

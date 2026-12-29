package wf.handson.mixin;

import com.pockyl.diegesis.api.client.motion.HandMotion;
import com.pockyl.diegesis.api.client.motion.WorldHooks;
import java.util.function.UnaryOperator;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.Doors;

/**
 * Hands-On Vanilla 1.6.0, BlockHands.doors(): the listener that plays the push (the lambda javac named lambda$doors$6) calls
 * motion.look(...) once for the clicked door block and once for its other half. Both calls go through wf.handson.Doors
 * instead: no kept picture for sliding doors, and the mirrored door of a double door is kept until the same touch.
 * If a later Hands-On names that lambda differently this simply does nothing (require = 0) and doors behave as the mod
 * ships them.
 */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.hands.BlockHands", remap = false)
public abstract class DoorsMixin {
    @Redirect(method = "lambda$doors$6", remap = false, require = 0,
        at = @At(value = "INVOKE", remap = false,
            target = "Lcom/pockyl/diegesis/api/client/motion/HandMotion;look(Lnet/minecraft/core/BlockPos;Ljava/util/function/UnaryOperator;Ljava/lang/String;)Lcom/pockyl/diegesis/api/client/motion/HandMotion;"))
    private static HandMotion wfhandson$doorLook(HandMotion motion, BlockPos pos, UnaryOperator<BlockState> drawn, String until) {
        try {
            return Doors.look(motion, pos, drawn, until);
        } catch (Throwable t) {
            return motion.look(pos, drawn, until);
        }
    }

    @Inject(method = "doors", at = @At("TAIL"), remap = false, require = 0)
    private static void wfhandson$doorsWatch(CallbackInfo ci) {
        WorldHooks.onBlockChange(Doors::isTurn, (level, pos, before, now) -> Doors.turned(pos));
    }
}

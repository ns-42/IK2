package wf.handson.mixin;

import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.WfHandson;

/** The crafting station draws what lies in it itself: stopped while Hands-On's scene shows the same items. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.BlockTwins", remap = false)
abstract class TwinsMixin {
    @Inject(method = "craftingTable", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$station(BlockState state, CallbackInfoReturnable<Boolean> cir) {
        if (WfHandson.station(state)) cir.setReturnValue(true);
    }
}

package wf.steel.mixin;

import com.simibubi.create.foundation.block.connected.CTModel;
import com.simibubi.create.foundation.block.connected.ConnectedTextureBehaviour;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.level.BlockAndTintGetter;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.client.model.data.ModelData;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/**
 * A block can carry two connected-texture wrappers. Alloyed's steel catwalk does: Create Deco's catwalk builder adds one
 * (which has no sheet for steel and does nothing) and Alloyed adds its own; the same goes for the bronze catwalk in wf_core.
 * Every wrapper writes its findings under the same key, the outer one last, so the outer one wins: with the do-nothing
 * wrapper outside, its empty findings wiped the real ones and the floor did not join.
 *
 * Which one is outside is a coin toss at every game start: Registrate keeps the callbacks a builder collects before
 * register() in a HashMultimap (AbstractRegistrate.registerCallbacks), whose order follows the identity hashes of the
 * lambdas. So the steel catwalk joined in one session and not in the next (12-29: joined at 16:11, not at 16:35, nothing
 * about it changed in between); the same toss decided the bronze one.
 *
 * Fix, for every block: a wrapper whose behaviour has no sheet for any of the six faces writes nothing at all, so it can
 * no longer wipe what the wrapper below it found. A wrapper with something to say behaves as before.
 * (This also ends the trick of "switching joining off with an empty outer wrapper"; nothing in the pack uses it any more.)
 */
@Mixin(value = CTModel.class, remap = false)
public abstract class CtSilentMixin {
    @Shadow(remap = false) @Final private ConnectedTextureBehaviour behaviour;

    @Inject(method = "gatherModelData", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wfsteel$nothingToSay(ModelData.Builder builder, BlockAndTintGetter world, BlockPos pos, BlockState state, ModelData blockEntityData,
                                      CallbackInfoReturnable<ModelData.Builder> cir) {
        try {
            for (Direction face : Direction.values()) {
                if (this.behaviour.getDataType(world, pos, state, face) != null) return;
            }
        } catch (Throwable t) {
            return;
        }
        cir.setReturnValue(builder);
    }
}

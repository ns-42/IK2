package wf.tweaks.mixin.perf;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.Level;
import net.neoforged.neoforge.fluids.FluidInteractionRegistry;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.perf.WfLandEdge;
import wf.tweaks.perf.WfPerf;

/** Lava and water check their neighbours for each other; nothing to meet yet in land that is not made. */
@Mixin(value = FluidInteractionRegistry.class, remap = false)
public abstract class FluidEdgeMixin {
    @Inject(method = "canInteract", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private static void wf$onlyLoadedLand(Level level, BlockPos pos, CallbackInfoReturnable<Boolean> cir) {
        if (WfPerf.landEdge && level instanceof ServerLevel server && !WfLandEdge.loadedAround(server, pos.getX(), pos.getZ(), 1)) {
            cir.setReturnValue(false);
        }
    }
}

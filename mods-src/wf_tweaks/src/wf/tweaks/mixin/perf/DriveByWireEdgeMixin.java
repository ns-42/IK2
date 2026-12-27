package wf.tweaks.mixin.perf;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.neoforged.neoforge.event.level.BlockEvent;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.perf.WfLandEdge;
import wf.tweaks.perf.WfPerf;

/**
 * Drive By Wire reads the redstone up to three blocks around every changed block. At the edge of the made land that made the
 * server wait until the next piece of land was finished (55 s in a test). There is no wire in land that is not there.
 */
@Pseudo
@Mixin(targets = "edn.stratodonut.drivebywire.WireCommonEvents", remap = false)
public abstract class DriveByWireEdgeMixin {
    @Inject(method = "onNeighborNotify", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private static void wf$onlyLoadedLand(BlockEvent.NeighborNotifyEvent event, CallbackInfo ci) {
        if (WfPerf.landEdge && event.getLevel() instanceof ServerLevel level) {
            BlockPos p = event.getPos();
            if (!WfLandEdge.loadedAround(level, p.getX(), p.getZ(), 3)) {
                ci.cancel();
            }
        }
    }
}

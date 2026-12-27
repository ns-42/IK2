package wf.tweaks.mixin.perf;

import java.util.function.BooleanSupplier;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.perf.WfPerf;

/** Only measures: writes down who made the server wait for a chunk, and for how long. */
@Mixin(targets = "net.minecraft.server.level.ServerChunkCache$MainThreadExecutor")
public abstract class ChunkWaitMixin {
    @Unique
    private int wf$depth;
    @Unique
    private long wf$from;

    @Inject(method = "managedBlock", at = @At("HEAD"), require = 0)
    private void wf$waitStarts(BooleanSupplier done, CallbackInfo ci) {
        if (this.wf$depth++ == 0) {
            this.wf$from = System.nanoTime();
        }
    }

    @Inject(method = "managedBlock", at = @At("RETURN"), require = 0)
    private void wf$waitEnds(BooleanSupplier done, CallbackInfo ci) {
        if (--this.wf$depth <= 0) {
            this.wf$depth = 0;
            long t = System.nanoTime() - this.wf$from;
            if (WfPerf.log && t > 50_000_000L) {
                WfPerf.waited(t);
            }
        }
    }
}

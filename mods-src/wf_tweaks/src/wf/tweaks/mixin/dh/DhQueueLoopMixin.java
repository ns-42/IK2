package wf.tweaks.mixin.dh;

import com.seibel.distanthorizons.core.api.internal.chunkUpdating.ChunkPosQueue;
import java.util.concurrent.locks.LockSupport;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/**
 * Distant Horizons holds every changed chunk back for a quarter of a second before it rebuilds the far view from it.
 * Its queue thread spent that wait asking "is the nearest one due yet?" as fast as it could: one processor core at
 * full load for as long as the player travels. When a round did nothing but wait, the thread now rests two
 * milliseconds before it asks again.
 */
@Pseudo
@Mixin(targets = "com.seibel.distanthorizons.core.api.internal.chunkUpdating.ChunkUpdateQueueManager", remap = false)
public abstract class DhQueueLoopMixin {
    @Shadow(remap = false)
    @Final
    public ChunkPosQueue updateQueue;
    @Shadow(remap = false)
    @Final
    public ChunkPosQueue preUpdateQueue;
    @Unique
    private int wf$preBefore;
    @Unique
    private int wf$updBefore;

    @Inject(method = "processQueue", at = @At("HEAD"), remap = false, require = 0)
    private void wf$countBefore(CallbackInfo ci) {
        this.wf$preBefore = this.preUpdateQueue.getQueuedCount();
        this.wf$updBefore = this.updateQueue.getQueuedCount();
    }

    @Inject(method = "processQueue", at = @At("TAIL"), remap = false, require = 0)
    private void wf$restWhileWaiting(CallbackInfo ci) {
        if (this.wf$preBefore == 0 && this.wf$updBefore > 0 && this.preUpdateQueue.getQueuedCount() == 0
            && this.updateQueue.getQueuedCount() >= this.wf$updBefore
            && Thread.currentThread().getName().startsWith("DH-Chunk Update Queue")) {
            LockSupport.parkNanos(2_000_000L);
        }
    }
}

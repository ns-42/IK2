package wf.tweaks.mixin.dh;

import com.seibel.distanthorizons.core.util.delayedSaveCache.DelayedBeaconSaveCache;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.leaks.WfLeaks;

/**
 * Every Distant Horizons level has two "delayed save" caches. Each registers itself (weakly) in a static set, and one
 * background thread looks at every entry of that set once a second. When a level closes, Distant Horizons takes the
 * data source cache out of the set but forgets the beacon cache. The weak entry alone would be harmless, but the
 * once-a-second look calls get() on it, and with a concurrent collector (ZGC) a get() during marking keeps the object
 * alive for that round. So the beacon cache of a world that was left never went away, and through it neither did the
 * level, the server and the whole old world: about half a gigabyte more for every time a world was joined again.
 * The beacon cache is now closed (taken out of the set) together with its level, like the other one.
 */
@Pseudo
@Mixin(targets = "com.seibel.distanthorizons.core.level.AbstractDhLevel", remap = false)
public abstract class DhBeaconCacheCloseMixin {
    @Shadow(remap = false)
    @Final
    protected DelayedBeaconSaveCache delayedBeaconSaveCache;

    @Inject(method = "close", at = @At("TAIL"), remap = false, require = 0)
    private void wf$closeBeaconCacheToo(CallbackInfo ci) {
        try {
            this.delayedBeaconSaveCache.close();
            WfLeaks.beaconCachesClosed++;
        } catch (Throwable t) {
            // leave it as Distant Horizons had it
        }
    }
}

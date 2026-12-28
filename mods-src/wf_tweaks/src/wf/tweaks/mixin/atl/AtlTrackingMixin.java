package wf.tweaks.mixin.atl;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

/**
 * All The Leaks notes every unloaded chunk, every world left, the stopped server and the players that logged out in
 * sets of weak references, to report what was not freed. The sets hash and compare by calling get() on the
 * references, so every chunk noted later touches old entries again, and with a concurrent collector (ZGC, which this
 * pack uses) a get() while the collector is marking keeps the object alive for that round. Distant Horizons unloads
 * chunks all the time, so some old chunk was touched in every round and each world ever left stayed in memory whole
 * (about 0.25 GB more per rejoin, shown by a heap dump: the old server had no holder at all, yet was never freed).
 * The fixes All The Leaks applies to other mods are kept; only this bookkeeping is switched off. Its leak report
 * (/atl and the F3 lines) therefore stays empty.
 */
@Pseudo
@Mixin(targets = {"dev.uncandango.alltheleaks.events.CommonEvents", "dev.uncandango.alltheleaks.events.ClientEvents"}, remap = false)
public abstract class AtlTrackingMixin {
    @Redirect(method = "*", at = @At(value = "INVOKE", target = "Ldev/uncandango/alltheleaks/mixin/Trackable;startTracking(Ljava/lang/Object;)V"),
        remap = false, require = 0)
    private static void wf$noTracking(Object o) {
        // not noted
    }
}

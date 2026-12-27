package wf.tweaks.mixin.rhino;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.perf.WfRhino;

/** Notes every script context Rhino makes (one per thread), so their class lists can be counted and trimmed. */
@Pseudo
@Mixin(targets = "dev.latvian.mods.rhino.Context", remap = false)
public abstract class RhinoContextMixin {
    @Inject(method = "<init>", at = @At("RETURN"), remap = false, require = 0)
    private void wf$seen(CallbackInfo ci) {
        WfRhino.seen(this);
    }
}

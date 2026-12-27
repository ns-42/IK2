package wf.tweaks.mixin.iaf;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.iaf.WfPoseCache;

/** When the tabula models are loaded again (resource reload), the kept sea serpent poses are dropped. */
@Pseudo
@Mixin(targets = "com.iafenvoy.uranus.client.model.util.TabulaModelHandlerHelper", remap = false)
public abstract class TabulaReloadMixin {
    @Inject(method = "reloadModel", at = @At("HEAD"), remap = false, require = 0)
    private static void wf$dropPoses(CallbackInfo ci) {
        WfPoseCache.clear();
    }
}

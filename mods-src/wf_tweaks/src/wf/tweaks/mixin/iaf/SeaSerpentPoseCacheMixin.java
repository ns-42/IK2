package wf.tweaks.mixin.iaf;

import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.iaf.WfPoseCache;

/**
 * Ice and Fire's sea serpent animator built a complete new model for every pose it looked up: at least twice per
 * serpent per frame, and up to four times per body part while a serpent jumps. The dragon animator keeps its pose
 * models; the serpent one did not. The pose models are only read, so one of each is kept.
 */
@Pseudo
@Mixin(targets = "com.iafenvoy.iceandfire.render.model.animator.SeaSerpentTabulaModelAnimator", remap = false)
public abstract class SeaSerpentPoseCacheMixin {
    @Inject(method = "resolve", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private static void wf$keptPose(ResourceLocation id, CallbackInfoReturnable<Object> cir) {
        Object kept = WfPoseCache.get(id);
        if (kept != null) {
            cir.setReturnValue(kept);
        }
    }

    @Inject(method = "resolve", at = @At("RETURN"), remap = false, require = 0)
    private static void wf$keepPose(ResourceLocation id, CallbackInfoReturnable<Object> cir) {
        WfPoseCache.put(id, cir.getReturnValue());
    }
}

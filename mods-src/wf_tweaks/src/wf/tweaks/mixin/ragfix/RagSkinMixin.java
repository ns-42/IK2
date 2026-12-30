package wf.tweaks.mixin.ragfix;

import net.minecraft.client.resources.DefaultPlayerSkin;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.perf.WfPerf;

/**
 * 12-30 (user: "when I punch my own ragdoll corpse, it turns into a Steve model"): hitting a player's corpse makes a new
 * ragdoll, and Ragdollified builds it on its physics thread. MCA Reborn paints a player's MCA look only on the main thread
 * and answers any other thread with the default skin (Steve), which was then kept as the final one. The default skin is
 * no final answer any more: it is asked for again while drawing, which is on the main thread.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdoll", remap = false)
public abstract class RagSkinMixin {
    @Shadow(remap = false)
    private ResourceLocation cachedPlayerSkin;
    @Shadow(remap = false)
    private boolean cachedSkinIsReal;

    @Inject(method = "getCachedPlayerSkin", at = @At("HEAD"), require = 0, remap = false)
    private void wf$askAgain(CallbackInfoReturnable<ResourceLocation> cir) {
        if (this.cachedSkinIsReal && WfPerf.ragCorpse && DefaultPlayerSkin.getDefaultTexture().equals(this.cachedPlayerSkin)) {
            this.cachedSkinIsReal = false;
        }
    }
}

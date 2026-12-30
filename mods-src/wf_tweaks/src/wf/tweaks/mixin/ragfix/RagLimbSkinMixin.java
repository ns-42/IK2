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

/** The same as RagSkinMixin for a player's severed limb. */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientDetachedLimb", remap = false)
public abstract class RagLimbSkinMixin {
    @Shadow(remap = false)
    private ResourceLocation playerSkin;
    @Shadow(remap = false)
    private boolean playerSkinIsReal;

    @Inject(method = "getPlayerSkin", at = @At("HEAD"), require = 0, remap = false)
    private void wf$askAgain(CallbackInfoReturnable<ResourceLocation> cir) {
        if (this.playerSkinIsReal && WfPerf.ragCorpse && DefaultPlayerSkin.getDefaultTexture().equals(this.playerSkin)) {
            this.playerSkinIsReal = false;
        }
    }
}

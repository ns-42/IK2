package wf.tweaks.mixin.aetherfall;

import net.minecraft.server.level.ServerPlayer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.aetherfall.WfAetherFall;

/** Only looks: notes who reports "on the ground" right after a player fell out of the Aether. Changes nothing. */
@Mixin(value = ServerPlayer.class, remap = false)
public abstract class FallGroundMixin {
    @Inject(method = "doCheckFallDamage", at = @At("HEAD"), remap = false, require = 0)
    private void wf$aetherGround(double dx, double dy, double dz, boolean onGround, CallbackInfo ci) {
        if (onGround) {
            WfAetherFall.ground((ServerPlayer) (Object) this, dy, true);
        }
    }
}

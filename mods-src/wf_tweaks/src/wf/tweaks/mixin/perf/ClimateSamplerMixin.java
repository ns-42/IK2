package wf.tweaks.mixin.perf;

import net.minecraft.world.level.biome.Climate;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.perf.WfBiomeCache;

/** Inside one biome lookup the same climate is asked for twice in a row; answer the second time from the first. */
@Mixin(Climate.Sampler.class)
public abstract class ClimateSamplerMixin {
    @Inject(method = "sample", at = @At("HEAD"), cancellable = true, require = 0)
    private void wf$again(int x, int y, int z, CallbackInfoReturnable<Climate.TargetPoint> cir) {
        WfBiomeCache.Last l = WfBiomeCache.LAST.get();
        if (l.depth > 0 && l.point != null && l.sampler == (Object) this && l.x == x && l.y == y && l.z == z) {
            cir.setReturnValue(l.point);
        }
    }

    @Inject(method = "sample", at = @At("RETURN"), require = 0)
    private void wf$first(int x, int y, int z, CallbackInfoReturnable<Climate.TargetPoint> cir) {
        WfBiomeCache.Last l = WfBiomeCache.LAST.get();
        if (l.depth > 0) {
            l.sampler = (Climate.Sampler) (Object) this;
            l.x = x;
            l.y = y;
            l.z = z;
            l.point = cir.getReturnValue();
        }
    }
}

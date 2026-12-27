package wf.tweaks.mixin.perf;

import net.minecraft.core.Holder;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.biome.Climate;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.perf.WfBiomeCache;
import wf.tweaks.perf.WfCachedSource;
import wf.tweaks.perf.WfPerf;

@Pseudo
@Mixin(targets = "dev.worldgen.lithostitched.impl.worldgen.biomeinjector.internal.InjectorBiomeSource", remap = false)
public abstract class InjectorBiomeSourceMixin implements WfCachedSource {
    @Unique
    private volatile Climate.Sampler wf$sampler;
    @Unique
    private volatile WfBiomeCache.Entry[] wf$table;

    @Override
    public void wf$world(Climate.Sampler sampler) {
        this.wf$sampler = null;
        this.wf$table = sampler == null ? null : new WfBiomeCache.Entry[WfBiomeCache.SIZE];
        this.wf$sampler = sampler;
    }

    @Override
    public Climate.Sampler wf$world() {
        return this.wf$sampler;
    }

    @Inject(method = "applyInjectors", at = @At("TAIL"), remap = false, require = 0)
    private void wf$rulesChanged(CallbackInfo ci) {
        Climate.Sampler s = this.wf$sampler;
        if (s != null) {
            this.wf$world(s);
        }
    }

    @Inject(method = "getNoiseBiome(IIILnet/minecraft/world/level/biome/Climate$Sampler;)Lnet/minecraft/core/Holder;",
        at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$known(int x, int y, int z, Climate.Sampler sampler, CallbackInfoReturnable<Holder<Biome>> cir) {
        if (!WfPerf.biomeCache) {
            return;
        }
        if (sampler == this.wf$sampler) {
            WfBiomeCache.Entry[] t = this.wf$table;
            Holder<Biome> b = t == null ? null : WfBiomeCache.get(t, x, y, z);
            if (b != null) {
                WfBiomeCache.HIT.increment();
                WfBiomeCache.Last v;
                if (!WfPerf.verify || (v = WfBiomeCache.LAST.get()).depth > 0 || (++v.count & 31) != 0) {
                    cir.setReturnValue(b);
                    return;
                }
                v.expected = b;
            } else {
                WfBiomeCache.MISS.increment();
            }
        } else {
            WfBiomeCache.OTHER.increment();
        }
        WfBiomeCache.LAST.get().depth++;
    }

    @Inject(method = "getNoiseBiome(IIILnet/minecraft/world/level/biome/Climate$Sampler;)Lnet/minecraft/core/Holder;",
        at = @At("RETURN"), remap = false, require = 0)
    private void wf$keep(int x, int y, int z, Climate.Sampler sampler, CallbackInfoReturnable<Holder<Biome>> cir) {
        WfBiomeCache.Last l = WfBiomeCache.LAST.get();
        if (l.depth > 0 && --l.depth == 0) {
            l.sampler = null;
            l.point = null;
            if (l.expected != null) {
                (l.expected.equals(cir.getReturnValue()) ? WfBiomeCache.SAME : WfBiomeCache.DIFFERENT).increment();
                l.expected = null;
            }
        }
        if (WfPerf.biomeCache && sampler == this.wf$sampler) {
            WfBiomeCache.Entry[] t = this.wf$table;
            if (t != null) {
                WfBiomeCache.put(t, x, y, z, cir.getReturnValue());
            }
        }
    }
}

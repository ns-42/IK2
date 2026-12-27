package wf.tweaks.perf;

import net.minecraft.world.level.biome.Climate;

public interface WfCachedSource {
    /** The world's own sampler; only its answers are kept. null clears the table. */
    void wf$world(Climate.Sampler sampler);

    Climate.Sampler wf$world();
}

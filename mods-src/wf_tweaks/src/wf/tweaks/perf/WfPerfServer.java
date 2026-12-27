package wf.tweaks.perf;

import java.util.concurrent.atomic.AtomicInteger;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.biome.BiomeSource;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.ChunkEvent;
import net.neoforged.neoforge.event.level.LevelEvent;
import net.neoforged.neoforge.event.tick.ServerTickEvent;

@EventBusSubscriber(modid = "wf_tweaks")
public final class WfPerfServer {
    private static final AtomicInteger MADE = new AtomicInteger();
    private static final AtomicInteger LOADED = new AtomicInteger();
    private static long lastTick;
    private static long since;
    private static long work;
    private static long tickStart;
    private static long maxTick;
    private static long maxGap;
    private static int ticks;

    private WfPerfServer() {
    }

    /** Lithostitched puts its biome source in place after the world is loaded, so look again now and then. */
    private static void bind(ServerLevel level) {
        BiomeSource source = level.getChunkSource().getGenerator().getBiomeSource();
        if (source instanceof WfCachedSource cached) {
            var sampler = level.getChunkSource().randomState().sampler();
            if (cached.wf$world() != sampler) {
                cached.wf$world(sampler);
                System.out.println("[wf_tweaks] biome lookups are remembered in " + level.dimension().location());
            }
        }
    }

    @SubscribeEvent
    public static void unload(LevelEvent.Unload e) {
        if (e.getLevel() instanceof ServerLevel level
            && level.getChunkSource().getGenerator().getBiomeSource() instanceof WfCachedSource cached) {
            cached.wf$world(null);
        }
    }

    @SubscribeEvent
    public static void chunk(ChunkEvent.Load e) {
        if (WfPerf.log && e.getLevel() instanceof ServerLevel) {
            (e.isNewChunk() ? MADE : LOADED).incrementAndGet();
        }
    }

    @SubscribeEvent
    public static void pre(ServerTickEvent.Pre e) {
        WfPerf.refresh();
        if (e.getServer().getTickCount() % 20 == 1) {
            for (ServerLevel level : e.getServer().getAllLevels()) {
                bind(level);
            }
        }
        tickStart = System.nanoTime();
    }

    @SubscribeEvent
    public static void post(ServerTickEvent.Post e) {
        if (!WfPerf.log) {
            since = 0;
            return;
        }
        long now = System.nanoTime();
        if (since == 0) {
            since = now;
            lastTick = now;
            return;
        }
        long t = now - tickStart;
        long gap = now - lastTick;
        lastTick = now;
        ticks++;
        work += t;
        maxTick = Math.max(maxTick, t);
        maxGap = Math.max(maxGap, gap);
        if (gap > 500_000_000L) {
            WfPerf.write("SERVER stood still " + WfPerf.ms(gap) + " ms");
        }
        if (now - since >= 10_000_000_000L) {
            double s = (now - since) / 1e9;
            Runtime r = Runtime.getRuntime();
            WfPerf.write(String.format(java.util.Locale.ROOT,
                "server: tps %.1f avgTick %s maxTick %s maxGap %s | made %d (%.1f/s) loaded %d | biome hit %d miss %d other %d same %d DIFFERENT %d | held %d | heap %d MB",
                ticks / s, WfPerf.ms(work / Math.max(1, ticks)), WfPerf.ms(maxTick), WfPerf.ms(maxGap),
                MADE.get(), MADE.get() / s, LOADED.get(),
                WfBiomeCache.HIT.sumThenReset(), WfBiomeCache.MISS.sumThenReset(), WfBiomeCache.OTHER.sumThenReset(),
                WfBiomeCache.SAME.sumThenReset(), WfBiomeCache.DIFFERENT.sumThenReset(),
                WfLandEdge.HELD.sumThenReset(), (r.totalMemory() - r.freeMemory()) >> 20));
            WfAlloc.log();
            MADE.set(0);
            LOADED.set(0);
            since = now;
            work = 0;
            ticks = 0;
            maxTick = 0;
            maxGap = 0;
        }
    }
}

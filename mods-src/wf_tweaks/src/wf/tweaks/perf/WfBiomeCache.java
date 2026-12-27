package wf.tweaks.perf;

import java.util.concurrent.atomic.LongAdder;
import net.minecraft.core.Holder;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.biome.Climate;

/**
 * Lithostitched's biome source works out the climate twice for every lookup, and features that ask for a biome while
 * land is made (rivers, crags) do so from scratch. A biome at a place never changes for one world, so the answers for
 * the world's own sampler are kept in a fixed-size table, and the second climate calculation reuses the first.
 */
public final class WfBiomeCache {
    public static final int SIZE = 1 << 17;
    public static final LongAdder HIT = new LongAdder();
    public static final LongAdder MISS = new LongAdder();
    public static final LongAdder OTHER = new LongAdder();

    public static final LongAdder SAME = new LongAdder();
    public static final LongAdder DIFFERENT = new LongAdder();

    /** Immutable, so it can be shared between threads without locks. */
    public static final class Entry {
        final int x;
        final int y;
        final int z;
        final Holder<Biome> biome;

        Entry(int x, int y, int z, Holder<Biome> biome) {
            this.x = x;
            this.y = y;
            this.z = z;
            this.biome = biome;
        }
    }

    /** The last climate worked out on this thread, only while a lookup is running. */
    public static final class Last {
        public int depth;
        public Climate.Sampler sampler;
        public int x;
        public int y;
        public int z;
        public Climate.TargetPoint point;
        public int count;
        public Holder<Biome> expected;
    }

    public static final ThreadLocal<Last> LAST = ThreadLocal.withInitial(Last::new);

    private WfBiomeCache() {
    }

    private static int slot(int x, int y, int z) {
        int h = x * 0x9E3779B1 ^ z * 0x85EBCA77 ^ y * 0xC2B2AE3D;
        return (h ^ h >>> 15) & SIZE - 1;
    }

    public static Holder<Biome> get(Entry[] table, int x, int y, int z) {
        Entry e = table[slot(x, y, z)];
        return e != null && e.x == x && e.y == y && e.z == z ? e.biome : null;
    }

    public static void put(Entry[] table, int x, int y, int z, Holder<Biome> biome) {
        if (biome != null) {
            table[slot(x, y, z)] = new Entry(x, y, z, biome);
        }
    }
}

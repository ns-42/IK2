package wf.tweaks.perf;

import java.util.concurrent.atomic.LongAdder;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.Mth;
import net.minecraft.world.entity.Entity;
import net.neoforged.fml.ModList;

/**
 * NeoForge loads the chunk a player steps into at once. If that chunk still has to be made, the server stands still
 * for everyone until it is done. This holds only that player at the edge until the chunk is there.
 */
public final class WfLandEdge {
    public static final LongAdder HELD = new LongAdder();
    private static final boolean SABLE = ModList.get() != null && ModList.get().isLoaded("sable");

    private WfLandEdge() {
    }

    public static boolean hold(ServerLevel level, Entity mover, double x, double z) {
        if (!WfPerf.landEdge) {
            return false;
        }
        if (Math.abs(x) > 2.0E7 || Math.abs(z) > 2.0E7) {
            return false;
        }
        int bx = Mth.floor(x);
        int bz = Mth.floor(z);
        int ox = Mth.floor(mover.getX());
        int oz = Mth.floor(mover.getZ());
        if (bx == ox && bz == oz) {
            return false;
        }
        boolean missing = (bx >> 4 != ox >> 4 || bz >> 4 != oz >> 4)
            && level.getChunkSource().getChunkNow(bx >> 4, bz >> 4) == null;
        // two blocks before the edge already: collision and water checks look at the next chunk too.
        // Someone who is that close already (teleported there) may still walk away.
        if (!missing && (loadedAround(level, bx, bz, 2) || !loadedAround(level, ox, oz, 2))) {
            return false;
        }
        if (SABLE && OnShip.test(mover)) {
            return false;
        }
        HELD.increment();
        return true;
    }

    public static boolean loadedAround(ServerLevel level, int x, int z, int reach) {
        int x1 = x - reach >> 4;
        int x2 = x + reach >> 4;
        int z1 = z - reach >> 4;
        int z2 = z + reach >> 4;
        for (int cx = x1; cx <= x2; cx++) {
            for (int cz = z1; cz <= z2; cz++) {
                if (level.getChunkSource().getChunkNow(cx, cz) == null) {
                    return false;
                }
            }
        }
        return true;
    }

    /** Someone standing on a moving ship must not be left behind by it. */
    private static final class OnShip {
        static boolean test(Entity e) {
            try {
                return dev.ryanhcode.sable.companion.SableCompanion.INSTANCE.getTrackingSubLevel(e) != null;
            } catch (Throwable t) {
                return true;
            }
        }
    }
}

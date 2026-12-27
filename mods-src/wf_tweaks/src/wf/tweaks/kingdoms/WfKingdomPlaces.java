package wf.tweaks.kingdoms;

import dev.otectus.mcakingdoms.api.SettlementCandidate;
import it.unimi.dsi.fastutil.longs.LongSet;
import java.util.Map;
import java.util.stream.Stream;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.TagKey;
import net.minecraft.world.level.chunk.LevelChunk;
import net.minecraft.world.level.levelgen.structure.Structure;

/**
 * MCA: Kingdoms also makes a settlement out of any group of beds and work stations it finds. Pirate ships, mage huts
 * and dungeons have those too, so they turned up as towns ("Discovered Hearthgrove" on a corsair ship). Only a group
 * that stands inside one of the pack's villages (#wf_tweaks:mca_villages) is kept.
 */
public final class WfKingdomPlaces {
    private static final TagKey<Structure> VILLAGES =
        TagKey.create(Registries.STRUCTURE, ResourceLocation.fromNamespaceAndPath("wf_tweaks", "mca_villages"));
    private static boolean told;

    private WfKingdomPlaces() {
    }

    public static Stream<SettlementCandidate> onlyVillages(ServerLevel level, Stream<SettlementCandidate> found) {
        return found.filter(c -> {
            boolean keep = inVillage(level, c.anchor());
            if (!keep && !told) {
                told = true;
                System.out.println("[wf_tweaks] not a settlement: beds and work stations at " + c.anchor().toShortString()
                    + " are not inside a village (first of this kind)");
            }
            return keep;
        });
    }

    /** Looks only at a chunk that is loaded; an unloaded one is judged when it is scanned itself. */
    public static boolean inVillage(ServerLevel level, BlockPos pos) {
        LevelChunk chunk = level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4);
        if (chunk == null) {
            return false;
        }
        Registry<Structure> structures = level.registryAccess().registryOrThrow(Registries.STRUCTURE);
        for (Map.Entry<Structure, LongSet> e : chunk.getAllReferences().entrySet()) {
            if (!((java.util.Collection<?>) e.getValue()).isEmpty() && structures.wrapAsHolder(e.getKey()).is(VILLAGES)) {
                return true;
            }
        }
        return false;
    }
}

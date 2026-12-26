package wf.tweaks.village;

import java.util.ArrayList;
import java.util.List;
import net.conczin.mca.server.world.data.Building;
import net.conczin.mca.server.world.data.Village;
import net.conczin.mca.server.world.data.VillageManager;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Holder;
import net.minecraft.core.HolderLookup;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.TagKey;
import net.minecraft.world.level.levelgen.structure.Structure;
import net.minecraft.world.level.levelgen.structure.StructureStart;
import net.minecraft.world.level.saveddata.SavedData;

/**
 * Where MCA may found a village by itself: only inside structures of the tag wf_tweaks:mca_villages (Integrated Villages).
 * MCA founds one around any room or bell a villager reports, so the caged villagers of a pillager outpost made it a village.
 * A player registering a building by hand (blueprint) still founds a village anywhere.
 */
public final class WfVillagePlaces {
    private static final TagKey<Structure> ALLOWED =
        TagKey.create(Registries.STRUCTURE, ResourceLocation.fromNamespaceAndPath("wf_tweaks", "mca_villages"));
    private static final int NEAR = 64;     // MCA's own reach for "belongs to that village"
    private static int said;

    private WfVillagePlaces() {
    }

    /** true: MCA must not turn this spot into a village of its own. */
    public static boolean refuse(ServerLevel level, VillageManager villages, BlockPos pos) {
        if (level == null || !level.hasChunk(pos.getX() >> 4, pos.getZ() >> 4)) return false;
        if (allowed(level, pos)) return false;
        // part of a village that already stands (a player's own too): MCA's business
        if (villages.findNearestVillage(pos, NEAR).isPresent()) return false;
        if (said++ < 8) System.out.println("[wf_tweaks] no village founded at " + pos.toShortString() + " (" + name(level, other(level, pos)) + ")");
        return true;
    }

    private static boolean allowed(ServerLevel level, BlockPos pos) {
        var registry = level.registryAccess().registryOrThrow(Registries.STRUCTURE);
        for (Structure s : level.structureManager().getAllStructuresAt(pos).keySet())
            if (registry.wrapAsHolder(s).is(ALLOWED)) return true;
        return false;
    }

    /** a generated structure, not one of the allowed villages, with a piece at this spot */
    private static Structure other(ServerLevel level, BlockPos pos) {
        StructureStart start = level.structureManager().getStructureWithPieceAt(pos, (Holder<Structure> h) -> !h.is(ALLOWED));
        return start.isValid() ? start.getStructure() : null;
    }

    private static String name(ServerLevel level, Structure s) {
        return s == null ? "no village structure" : String.valueOf(level.registryAccess().registryOrThrow(Registries.STRUCTURE).getKey(s));
    }

    /** Villages from before this rule, each looked at once: gone when nothing of it stands in an allowed village and some of it in another structure. */
    public static void review(ServerLevel level, VillageManager villages) {
        List<Village> all = new ArrayList<>();
        for (Village v : villages) all.add(v);
        Reviewed done = Reviewed.get(level);
        if (done.first < 0) {
            int first = 0;
            for (Village v : all) first = Math.max(first, v.getId() + 1);
            done.first = first;
            done.setDirty();
        }
        for (Village v : all) {
            if (v.getId() >= done.first || done.ids.contains(v.getId())) continue;
            List<BlockPos> spots = new ArrayList<>();
            for (Building b : v) spots.add(new BlockPos(b.getCenter()));
            boolean ready = !spots.isEmpty(), good = false;
            Structure bad = null;
            for (BlockPos p : spots) {
                if (!level.hasChunk(p.getX() >> 4, p.getZ() >> 4)) { ready = false; continue; }
                if (allowed(level, p)) { good = true; break; }
                if (bad == null) bad = other(level, p);
            }
            if (!good && !ready) continue;
            if (!good && bad != null) {
                System.out.println("[wf_tweaks] " + v.getName() + " (village " + v.getId() + ") is no village any more: " + name(level, bad));
                villages.removeVillage(v.getId());
            }
            done.ids.add(v.getId());
            done.setDirty();
        }
    }

    static final class Reviewed extends SavedData {
        int first = -1;
        final java.util.Set<Integer> ids = new java.util.TreeSet<>();

        static Reviewed get(ServerLevel level) {
            return level.getDataStorage().computeIfAbsent(new SavedData.Factory<>(Reviewed::new, Reviewed::load), "wf_village_places");
        }

        private static Reviewed load(CompoundTag tag, HolderLookup.Provider p) {
            Reviewed r = new Reviewed();
            r.first = tag.contains("first") ? tag.getInt("first") : -1;
            for (int i : tag.getIntArray("ids")) r.ids.add(i);
            return r;
        }

        @Override
        public CompoundTag save(CompoundTag tag, HolderLookup.Provider p) {
            tag.putInt("first", first);
            tag.putIntArray("ids", new ArrayList<>(ids));
            return tag;
        }
    }
}

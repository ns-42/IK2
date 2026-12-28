package wf.tweaks.animals;

import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.FluidTags;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.SpawnPlacementTypes;
import net.minecraft.world.level.ServerLevelAccessor;
import net.minecraft.world.level.levelgen.Heightmap;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.entity.RegisterSpawnPlacementsEvent;

/**
 * Wild Threefold Compat's megalodon (naturalist:megalodon, a great white at twice the size) only has a spawn egg and no rule for
 * where it may appear. The pack lets it spawn in deep oceans (kubejs/data/warfactions/neoforge/biome_modifier/megalodon.json);
 * this gives it the rule a shark that size needs: in water, well below the surface, with water above it.
 */
@EventBusSubscriber(modid = "wf_tweaks", bus = EventBusSubscriber.Bus.MOD)
public final class WfMegalodonSpawn {
    private WfMegalodonSpawn() {
    }

    @SubscribeEvent
    @SuppressWarnings("unchecked")
    public static void placements(RegisterSpawnPlacementsEvent event) {
        EntityType<?> type = BuiltInRegistries.ENTITY_TYPE.getOptional(ResourceLocation.fromNamespaceAndPath("naturalist", "megalodon")).orElse(null);
        if (type == null) {
            return;
        }
        try {
            register(event, (EntityType<Mob>) type);
            System.out.println("[wf_tweaks] megalodon: deep-water spawn rule set");
        } catch (Throwable t) {
            System.out.println("[wf_tweaks] megalodon: spawn rule not set: " + t);
        }
    }

    private static <T extends Mob> void register(RegisterSpawnPlacementsEvent event, EntityType<T> type) {
        event.register(type, SpawnPlacementTypes.IN_WATER, Heightmap.Types.MOTION_BLOCKING_NO_LEAVES,
                (t, level, reason, pos, random) -> deepWater(level, pos), RegisterSpawnPlacementsEvent.Operation.REPLACE);
    }

    static boolean deepWater(ServerLevelAccessor level, BlockPos pos) {
        if (pos.getY() > level.getSeaLevel() - 12) {
            return false;
        }
        for (int up = 0; up <= 4; up++) {
            if (!level.getFluidState(pos.above(up)).is(FluidTags.WATER)) {
                return false;
            }
        }
        return true;
    }
}

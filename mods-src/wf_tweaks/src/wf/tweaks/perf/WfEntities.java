package wf.tweaks.perf;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import net.minecraft.core.Holder;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.tags.TagKey;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.MobCategory;
import net.minecraft.world.item.SpawnEggItem;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.biome.MobSpawnSettings;
import net.neoforged.neoforge.server.ServerLifecycleHooks;

/**
 * Test tool, runs only when asked for by changing {@code entities=NAME} in config/wf_perf.properties while a world is open.
 * Writes one line per kind of creature to logs/wf_entities_NAME.txt: its spawn group, whether it has a spawn egg, in how many
 * biomes it spawns by itself, and where the Field Guide mod would list it (it lists by spawn group and its own tags).
 */
public final class WfEntities {
    private WfEntities() {
    }

    private static TagKey<EntityType<?>> tag(String ns, String path) {
        return TagKey.create(Registries.ENTITY_TYPE, ResourceLocation.fromNamespaceAndPath(ns, path));
    }

    public static void dump(String name) {
        try {
            MinecraftServer server = ServerLifecycleHooks.getCurrentServer();
            if (server == null) {
                WfPerf.write("entities: no world open, nothing written");
                return;
            }
            String clean = name.replaceAll("[^A-Za-z0-9_-]", "_");
            Map<EntityType<?>, Integer> biomes = new HashMap<>();
            for (Biome b : server.registryAccess().registryOrThrow(Registries.BIOME)) {
                MobSpawnSettings s = b.getMobSettings();
                for (MobCategory c : MobCategory.values()) {
                    java.util.HashSet<EntityType<?>> seen = new java.util.HashSet<>();
                    for (MobSpawnSettings.SpawnerData d : s.getMobs(c).unwrap()) {
                        if (seen.add(d.type)) {
                            biomes.merge(d.type, 1, Integer::sum);
                        }
                    }
                }
            }
            TagKey<EntityType<?>> black = tag("fieldguide", "blacklisted");
            TagKey<EntityType<?>> boss = tag("fieldguide", "bosses");
            TagKey<EntityType<?>> blackAnimals = tag("fieldguide", "blacklisted/fieldguide/animals");
            TagKey<EntityType<?>> blackMonsters = tag("fieldguide", "blacklisted/fieldguide/monsters");
            List<String> out = new ArrayList<>();
            out.add("# id\tgroup\tegg\tbiomes\tfield guide page");
            for (EntityType<?> t : BuiltInRegistries.ENTITY_TYPE) {
                ResourceLocation id = BuiltInRegistries.ENTITY_TYPE.getKey(t);
                Holder<EntityType<?>> h = t.builtInRegistryHolder();
                boolean egg = SpawnEggItem.byId(t) != null;
                boolean isBoss = h.is(boss);
                MobCategory c = t.getCategory();
                String page;
                if (h.is(black)) {
                    page = "hidden";
                } else if (isBoss) {
                    page = "bosses";
                } else if (c == MobCategory.MONSTER) {
                    page = h.is(blackMonsters) ? "hidden" : "monsters";
                } else if (c != MobCategory.MISC || egg) {
                    page = h.is(blackAnimals) ? "hidden" : "animals";
                } else {
                    page = "-";
                }
                out.add(id + "\t" + c.getName() + "\t" + (egg ? "egg" : "-") + "\t" + biomes.getOrDefault(t, 0) + "\t" + page);
            }
            Path p = Path.of("logs", "wf_entities_" + clean + ".txt");
            Files.write(p, out);
            WfPerf.write("entities: " + (out.size() - 1) + " kinds written to " + p);
        } catch (Throwable t) {
            WfPerf.write("entities: failed " + t);
        }
    }
}

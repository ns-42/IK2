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
            plants(clean);
        } catch (Throwable t) {
            WfPerf.write("entities: failed " + t);
        }
    }

    /**
     * The Field Guide's Plants pages, asked from the mod itself (by reflection, so nothing breaks without it): one line per page
     * with the language key its text is read from and whether any text exists for it yet. Written to logs/wf_plants_NAME.txt.
     */
    private static void plants(String clean) {
        try {
            Class<?> reg = Class.forName("com.evandev.fieldguide.api.AutoPopulateRegistry");
            java.lang.reflect.Method get = reg.getMethod("getEntries", String.class, ResourceLocation.class);
            java.lang.reflect.Method key = reg.getMethod("getEntryKey", Object.class);
            ResourceLocation cat = ResourceLocation.fromNamespaceAndPath("fieldguide", "plants");
            net.minecraft.locale.Language lang = net.minecraft.locale.Language.getInstance();
            List<String> out = new ArrayList<>();
            out.add("# kind\tlanguage key\tname\ttext");
            for (String strat : new String[] {"plants", "trees"}) {
                for (Object o : (List<?>) get.invoke(null, strat, cat)) {
                    String k = String.valueOf(key.invoke(null, o));
                    int c = k.indexOf(':');
                    int sl = k.indexOf('/');
                    if (c < 0 || sl < 0) {
                        out.add(strat + "\t" + k + "\t?\t?");
                        continue;
                    }
                    String type = k.substring(0, c);
                    String ns = k.substring(c + 1, sl);
                    String path = k.substring(sl + 1);
                    String own = "fieldguide." + type + "." + ns + "." + path.replace('/', '.') + ".description";
                    String name = o instanceof net.minecraft.world.level.block.Block b ? b.getName().getString() : "";
                    String text = lang.has(own) ? "own" : lang.has("lore." + ns + "." + path) ? "lore" : "-";
                    out.add(strat + "\t" + own + "\t" + name + "\t" + text);
                }
            }
            Path p = Path.of("logs", "wf_plants_" + clean + ".txt");
            Files.write(p, out);
            WfPerf.write("plants: " + (out.size() - 1) + " pages written to " + p);
        } catch (Throwable t) {
            WfPerf.write("plants: failed " + t);
        }
    }
}

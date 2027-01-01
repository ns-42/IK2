package wf.tweaks.placed;

import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.nbt.ListTag;
import net.minecraft.nbt.Tag;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplate;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplate.StructureBlockInfo;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplate.StructureEntityInfo;
import wf.tweaks.mixin.placed.StructureTemplateAccessor;

/**
 * 2027-01-01 (user: diamonds "only in like the real high level structures that are difficult to get into"; "some of them were even
 * in villages on like little supplementary shelves"; "the pedestals and the shelves and all that"; presents too).
 * Items a structure file carries itself have no loot table, so the loot scripts never see them. Easy structures: diamonds become
 * amethyst, diamond / netherite gear its iron version (which the tool converter then makes a Tinkers one). Hard structures keep
 * theirs, two diamonds a stack at most. Diamond blocks and ancient debris built into walls (and the one netherite block) become lapis and blackstone everywhere.
 * Mobs' own gear is left to the mob scripts. The chest tables are wf_aa_loot_diamonds.js.
 */
public final class PlacedLoot {
    private PlacedLoot() {}

    private static final Pattern OURS = Pattern.compile("(?:idas|integrated_villages|integrated_seven_seas|integrated_aether|dungeons_arise|dungeons_arise_seven_seas|philipsruins|incendium"
        + "|irons_spellbooks|butchery|aether_villages|betterstrongholds|betterdungeons|knightsheraldry|create_ltab|create_easy_structures|create_rustic_structures"
        + "|classic_caravans|biomeswevegone|wf_ruins|warfactions):.*");
    private static final Pattern HARD = Pattern.compile("idas:(?:labyrinth|dread_citadel|desert_pyramid|castle|pillager_fortress|archmages_tower|necromancers_spire"
        + "|frozen_crypt|haunted_manor|ruins_of_the_deep)/.*|(?:dungeons_arise|integrated)_seven_seas:.*|betterstrongholds:.*"
        + "|dungeons_arise:(?:heavenly_challenger|heavenly_conqueror|heavenly_rider|keep_kayra|kisegi_sanctuary|infested_temple|desert_hall|mining_complex)/.*|integrated_aether:.*|incendium:.*"
        + "|irons_spellbooks:(?:citadel|catacombs|ice_spider_den|evoker_fort).*");
    private static final Pattern GEAR = Pattern.compile("(minecraft|farmersdelight):(?:diamond|netherite)_(sword|axe|pickaxe|shovel|hoe|helmet|chestplate|leggings|boots|horse_armor|knife)");
    private static final AtomicBoolean SAID = new AtomicBoolean(), WARNED = new AtomicBoolean();

    public static boolean hard(String id) { return HARD.matcher(id).matches(); }

    public static void clean(ResourceLocation id, StructureTemplate template) {
        try {
            String name = id.toString();
            if (!OURS.matcher(name).matches()) return;
            boolean hard = hard(name);
            int n = 0;
            StructureTemplateAccessor t = (StructureTemplateAccessor) template;
            for (StructureTemplate.Palette palette : t.wf$palettes()) {
                List<StructureBlockInfo> blocks = palette.blocks();
                for (int i = 0; i < blocks.size(); i++) {
                    StructureBlockInfo b = blocks.get(i);
                    if (b.nbt() != null && !spawner(b.nbt())) n += walk(b.nbt(), hard);
                    Block swap = b.state().is(Blocks.DIAMOND_BLOCK) ? Blocks.LAPIS_BLOCK : b.state().is(Blocks.ANCIENT_DEBRIS) ? Blocks.BLACKSTONE
                        : b.state().is(Blocks.NETHERITE_BLOCK) ? Blocks.POLISHED_BLACKSTONE : null;
                    if (swap != null) { blocks.set(i, new StructureBlockInfo(b.pos(), swap.defaultBlockState(), b.nbt())); n++; }
                }
            }
            for (StructureEntityInfo e : t.wf$entities()) if (e.nbt != null && holder(e.nbt.getString("id"))) n += walk(e.nbt, hard);
            if (n > 0 && SAID.compareAndSet(false, true)) System.out.println("[wf_tweaks] placed valuables toned down (first: " + n + " in " + name + ")");
        } catch (Throwable x) {
            if (WARNED.compareAndSet(false, true)) System.out.println("[wf_tweaks] placed valuables: " + id + ": " + x);
        }
    }

    /** things standing or lying around, not creatures wearing their gear */
    static boolean holder(String id) {
        return id.equals("minecraft:item") || id.endsWith("_frame") || id.endsWith("armor_stand");
    }

    static boolean spawner(CompoundTag nbt) {
        String id = nbt.getString("id");
        return id.endsWith("spawner") || nbt.contains("SpawnData") || nbt.contains("spawn_potentials");
    }

    /** every item inside the tag; returns how many were changed */
    static int walk(Tag tag, boolean hard) {
        int n = 0;
        if (tag instanceof CompoundTag c) {
            if (c.contains("id", Tag.TAG_STRING) && (c.contains("count") || c.contains("Count"))) n += item(c, hard) ? 1 : 0;
            for (String k : c.getAllKeys().toArray(new String[0])) n += walk(c.get(k), hard);
        } else if (tag instanceof ListTag l && (l.getElementType() == Tag.TAG_COMPOUND || l.getElementType() == Tag.TAG_LIST)) {
            for (int i = 0; i < l.size(); i++) n += walk(l.get(i), hard);
        }
        return n;
    }

    static boolean item(CompoundTag c, boolean hard) {
        String id = c.getString("id"), key = c.contains("count") ? "count" : "Count";
        int count = c.getInt(key);
        if (hard) {
            if (id.equals("minecraft:diamond_block")) { c.putString("id", "minecraft:diamond"); count(c, key, 2); return true; }
            if (id.equals("minecraft:diamond") && count > 2) { count(c, key, 2); return true; }
            return false;
        }
        String to = switch (id) {
            case "minecraft:diamond" -> "minecraft:amethyst_shard";
            case "minecraft:diamond_block" -> "minecraft:amethyst_block";
            case "minecraft:netherite_scrap", "minecraft:netherite_ingot", "minecraft:ancient_debris" -> "minecraft:iron_ingot";
            case "minecraft:enchanted_golden_apple" -> "minecraft:golden_apple";
            default -> {
                var m = GEAR.matcher(id);
                yield m.matches() ? m.group(1) + ":iron_" + m.group(2) : null;
            }
        };
        if (to == null) return false;
        c.putString("id", to);
        return true;
    }

    private static void count(CompoundTag c, String key, int n) {
        if (c.get(key) instanceof net.minecraft.nbt.ByteTag) c.putByte(key, (byte) n); else c.putInt(key, n);
    }
}

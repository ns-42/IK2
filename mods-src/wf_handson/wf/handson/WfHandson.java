package wf.handson;

import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.fml.ModList;
import net.neoforged.fml.common.Mod;
import org.slf4j.LoggerFactory;
import org.slf4j.Logger;

/** Which blocks of other mods Hands-On Vanilla's stations take, and when they keep their own window. */
@Mod("wf_handson")
public final class WfHandson {
    public static final Logger LOG = LoggerFactory.getLogger("wf_handson");
    public static final ResourceLocation STATION = ResourceLocation.fromNamespaceAndPath("craftingstation", "crafting_station");
    private static final ResourceLocation APOTH_TABLE = ResourceLocation.fromNamespaceAndPath("apothic_enchanting", "enchanting_table");
    /** The Raven's table has a menu of its own: the same slots and offers, its Eterna, Quanta and Arcana set by hand in its window. */
    private static final ResourceLocation RAVEN_TABLE = ResourceLocation.fromNamespaceAndPath("apothic_enchanting", "raven_enchanting_table");
    private static final ResourceLocation APOTHIC_TABLE = ResourceLocation.fromNamespaceAndPath("apothic_enchanting", "apothic_enchanting_table");
    private static final String STATION_MENU = "com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu";
    private static Boolean apoth;

    public WfHandson() {
    }

    public static boolean apoth() {
        if (apoth == null) apoth = ModList.get().isLoaded("apothic_enchanting");
        return apoth;
    }

    /** The menus a station takes beside vanilla's: the list with Visual Workbench's is the crafting table's, Easy Magic's the enchanting table's. */
    public static ResourceLocation[] menus(ResourceLocation[] names) {
        ResourceLocation[] more = null;
        for (ResourceLocation name : names) {
            if (name.getNamespace().equals("visualworkbench")) more = new ResourceLocation[] {STATION};
            if (name.getNamespace().equals("easymagic")) more = new ResourceLocation[] {APOTH_TABLE, RAVEN_TABLE};
        }
        if (more == null) return names;
        ResourceLocation[] all = java.util.Arrays.copyOf(names, names.length + more.length);
        System.arraycopy(more, 0, all, names.length, more.length);
        LOG.info("[wf_handson] Hands-On takes the menus {}", java.util.Arrays.toString(more));
        return all;
    }

    /** False: the block opens its own window, as without Hands-On. */
    public static boolean opens(Player player, BlockPos pos, BlockState state) {
        ResourceLocation id = BuiltInRegistries.BLOCK.getKey(state.getBlock());
        if (id.getNamespace().equals("craftingstation")) {
            // The slab is half as high as the scene; beside a chest the window shows the chest too.
            return id.equals(STATION) && !player.isShiftKeyDown() && !Sides.any(player.level(), pos, player);
        }
        if (id.getNamespace().equals("tconstruct")) return false;
        if (apothTable(state) || state.is(Blocks.ENCHANTING_TABLE) && apoth()) return !player.isShiftKeyDown();
        return true;
    }

    /** Apothic Enchanting's own two tables beside the plain one. */
    public static boolean apothTable(BlockState state) {
        ResourceLocation id = BuiltInRegistries.BLOCK.getKey(state.getBlock());
        return id.equals(APOTHIC_TABLE) || id.equals(RAVEN_TABLE);
    }

    public static boolean station(BlockState state) {
        return BuiltInRegistries.BLOCK.getKey(state.getBlock()).equals(STATION);
    }

    public static boolean stationMenu(AbstractContainerMenu menu) {
        return menu != null && menu.getClass().getName().equals(STATION_MENU);
    }
}

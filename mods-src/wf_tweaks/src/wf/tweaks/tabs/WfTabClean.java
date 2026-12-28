package wf.tweaks.tabs;

import java.util.ArrayList;
import java.util.List;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.BuildCreativeModeTabContentsEvent;

/**
 * The pack keeps one item where several mods ship the same thing (kubejs/server_scripts/wf_dup_convert.js, wf_one_meat.js):
 * the retired copy turns into the kept item wherever it shows up, and it carries the tag wf_core:jei_hidden so recipe viewers
 * skip it. It still sat in its mod's creative tab, where it looked like an item with no use. This takes every tagged copy out
 * of every creative tab, the search tab included.
 */
@EventBusSubscriber(modid = "wf_tweaks", bus = EventBusSubscriber.Bus.MOD, value = Dist.CLIENT)
public final class WfTabClean {
    private static final TagKey<Item> RETIRED =
        TagKey.create(Registries.ITEM, ResourceLocation.fromNamespaceAndPath("wf_core", "jei_hidden"));
    private static boolean said;

    private WfTabClean() {
    }

    @SubscribeEvent(priority = EventPriority.LOWEST)
    public static void onBuild(BuildCreativeModeTabContentsEvent e) {
        try {
            // the two sets are handed out read-only: collect first, then take out through the event
            List<ItemStack> gone = new ArrayList<>();
            for (ItemStack s : e.getParentEntries()) {
                if (s.is(RETIRED)) {
                    gone.add(s);
                }
            }
            for (ItemStack s : e.getSearchEntries()) {
                if (s.is(RETIRED)) {
                    gone.add(s);
                }
            }
            for (ItemStack s : gone) {
                e.remove(s, CreativeModeTab.TabVisibility.PARENT_AND_SEARCH_TABS);
            }
            if (!gone.isEmpty() && !said) {
                said = true;
                org.slf4j.LoggerFactory.getLogger("wf_tweaks").info("[wf_tweaks] retired copies are taken out of the creative tabs (first tab with any: {})", e.getTabKey().location());
            }
        } catch (Throwable t) {
            if (!said) {
                said = true;
                org.slf4j.LoggerFactory.getLogger("wf_tweaks").warn("[wf_tweaks] creative tab clean-up failed: {}", t.toString());
            }
        }
    }
}

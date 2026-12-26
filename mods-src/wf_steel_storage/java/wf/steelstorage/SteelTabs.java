package wf.steelstorage;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.event.BuildCreativeModeTabContentsEvent;
import net.p3pp3rf1y.sophisticatedcore.util.BlockItemBase;
import net.p3pp3rf1y.sophisticatedcore.util.ItemBase;
import net.p3pp3rf1y.sophisticatedstorage.init.ModItems;

/** The steel items in the Sophisticated tabs, each right before its diamond one. */
final class SteelTabs {
    private SteelTabs() {}

    static void fill(BuildCreativeModeTabContentsEvent event) {
        if (event.getTab() == ModItems.CREATIVE_TAB.get()) {
            for (WfSteelStorage.Step step : WfSteelStorage.STORAGES) add(event, step.steel().get().asItem(), step.diamond().get().asItem());
            Map.of(WfSteelStorage.BASIC_TO_STEEL, ModItems.BASIC_TO_DIAMOND_TIER_UPGRADE,
                   WfSteelStorage.COPPER_TO_STEEL, ModItems.COPPER_TO_DIAMOND_TIER_UPGRADE,
                   WfSteelStorage.IRON_TO_STEEL, ModItems.IRON_TO_DIAMOND_TIER_UPGRADE,
                   WfSteelStorage.GOLD_TO_STEEL, ModItems.GOLD_TO_DIAMOND_TIER_UPGRADE)
               .forEach((steel, diamond) -> add(event, steel.get(), diamond.get()));
            add(event, WfSteelStorage.STEEL_TO_DIAMOND.get(), ModItems.DIAMOND_TO_NETHERITE_TIER_UPGRADE.get());
            add(event, WfSteelStorage.STEEL_TO_NETHERITE.get(), ModItems.DIAMOND_TO_NETHERITE_TIER_UPGRADE.get());
        } else if (event.getTab() == net.p3pp3rf1y.sophisticatedbackpacks.init.ModItems.CREATIVE_TAB.get()) {
            add(event, WfSteelStorage.BACKPACK.get(), net.p3pp3rf1y.sophisticatedbackpacks.init.ModItems.DIAMOND_BACKPACK.get());
        }
    }

    private static void add(BuildCreativeModeTabContentsEvent event, Item steel, Item before) {
        List<ItemStack> stacks = new ArrayList<>();
        Consumer<ItemStack> to = stacks::add;
        if (steel instanceof BlockItemBase item) item.addCreativeTabItems(to);
        else if (steel instanceof ItemBase item) item.addCreativeTabItems(to);
        if (stacks.isEmpty()) stacks.add(new ItemStack(steel));
        Collection<ItemStack> there = event.getParentEntries();
        ItemStack place = null;
        for (ItemStack stack : there) if (stack.is(before)) { place = stack; break; }
        for (ItemStack stack : stacks) {
            if (there.contains(stack)) continue;
            if (place != null) event.insertBefore(place, stack, CreativeModeTab.TabVisibility.PARENT_AND_SEARCH_TABS);
            else event.accept(stack);
        }
    }
}

package wf.handson;

import com.pockyl.handson_vanilla.RecipeLaying;
import it.unimi.dsi.fastutil.ints.IntArrayList;
import it.unimi.dsi.fastutil.ints.IntIterator;
import it.unimi.dsi.fastutil.ints.IntList;
import net.minecraft.core.component.DataComponents;
import net.minecraft.recipebook.PlaceRecipe;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.StackedContents;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ClickType;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.crafting.CraftingRecipe;
import net.minecraft.world.item.crafting.Recipe;
import net.minecraft.world.item.crafting.RecipeHolder;

/**
 * The recipe book at a crafting station beside a chest: what the player doesn't carry comes out of the chest, as at
 * Tinkers' own crafting station. Whatever he carries himself is laid by Hands-On as before.
 */
public final class StationLaying {
    /** counted from one slot: more than nine cells of 64 can use */
    private static final int MOST = 4096;

    private StationLaying() {
    }

    public static RecipeLaying.Outcome lay(StationGrid grid, Inventory inventory, RecipeHolder<?> holder, boolean all, RecipeLaying.Clicker clicker) {
        AbstractContainerMenu menu = grid.menu();
        Recipe<?> recipe = holder.value();
        StackedContents have = new StackedContents();
        inventory.fillStackedContents(have);
        grid.fillCraftSlotsStackedContents(have);
        boolean alone = have.canCraft(recipe, null);
        for (ItemStack stack : StationSides.items(menu)) { // as accountSimpleStack, which counts 64 at most: a limited barrel's slot holds thousands
            if (!stack.isDamaged() && !stack.isEnchanted() && !stack.has(DataComponents.CUSTOM_NAME)) have.accountStack(stack, MOST);
        }
        if (StationSides.items(menu).isEmpty() || alone && !all || !grid.getCarried().isEmpty() || !have.canCraft(recipe, null)) {
            return RecipeLaying.lay(grid, inventory, holder, all, clicker);
        }
        int biggest = have.getBiggestCraftableStack(holder, null);
        int sets = 1;
        if (all) {
            sets = biggest;
        } else if (matches(grid, holder)) { // the same page again: one more of everything
            int fewest = 64;
            for (int i = 1; i <= 9; i++) {
                ItemStack there = menu.getSlot(i).getItem();
                if (!there.isEmpty()) fewest = Math.min(fewest, there.getCount());
            }
            sets = Math.min(biggest, fewest + 1);
        }
        IntList picks = new IntArrayList();
        if (!have.canCraft(recipe, picks, sets)) return RecipeLaying.Outcome.UNCHANGED;
        for (IntIterator it = picks.iterator(); it.hasNext(); ) {
            ItemStack stack = StackedContents.fromStackingIndex(it.nextInt());
            if (!stack.isEmpty()) sets = Math.min(sets, stack.getMaxStackSize());
        }
        picks.clear();
        if (!have.canCraft(recipe, picks, sets)) return RecipeLaying.Outcome.UNCHANGED;
        ItemStack[] wanted = new ItemStack[10];
        PlaceRecipe<Integer> placing = (picked, slot, most, x, y) -> {
            ItemStack item = StackedContents.fromStackingIndex(picked);
            if (!item.isEmpty() && slot >= 1 && slot <= 9) wanted[slot] = item;
        };
        placing.placeRecipe(3, 3, 0, holder, picks.iterator(), sets);
        for (int i = 1; i <= 9; i++) {
            ItemStack there = menu.getSlot(i).getItem();
            if (!there.isEmpty() && (wanted[i] == null || !ItemStack.isSameItemSameComponents(there, wanted[i]) || there.getCount() > sets)) {
                clicker.click(i, 0, ClickType.QUICK_MOVE);
                if (!menu.getSlot(i).getItem().isEmpty()) return RecipeLaying.Outcome.UNCHANGED;
            }
        }
        for (int i = 1; i <= 9; i++) {
            if (wanted[i] != null) fill(menu, inventory, i, wanted[i], sets, clicker);
        }
        return RecipeLaying.Outcome.LAID;
    }

    @SuppressWarnings("unchecked")
    private static boolean matches(StationGrid grid, RecipeHolder<?> holder) {
        return holder.value() instanceof CraftingRecipe && grid.recipeMatches((RecipeHolder<CraftingRecipe>) holder);
    }

    private static void fill(AbstractContainerMenu menu, Inventory inventory, int cell, ItemStack item, int count, RecipeLaying.Clicker clicker) {
        for (int move = 0; move < 64; move++) {
            ItemStack there = menu.getSlot(cell).getItem();
            int need = count - there.getCount();
            if (need <= 0) return;
            int source = source(menu, inventory, item);
            if (source < 0) return;
            ItemStack stack = menu.getSlot(source).getItem();
            int held = Math.min(stack.getCount(), stack.getMaxStackSize());
            clicker.click(source, 0, ClickType.PICKUP);
            if (menu.getCarried().isEmpty()) return;
            if (held <= need) {
                clicker.click(cell, 0, ClickType.PICKUP);
            } else {
                for (int i = 0; i < need; i++) clicker.click(cell, 1, ClickType.PICKUP);
            }
            if (!menu.getCarried().isEmpty()) clicker.click(source, 0, ClickType.PICKUP);
            if (!menu.getCarried().isEmpty()) { // the chest won't take it back
                int free = free(menu, inventory);
                if (free >= 0) clicker.click(free, 0, ClickType.PICKUP);
                return;
            }
        }
    }

    /** the player's own first */
    private static int source(AbstractContainerMenu menu, Inventory inventory, ItemStack item) {
        int end = StationSides.end(menu, inventory);
        for (int i = end; i < menu.slots.size(); i++) {
            if (menu.slots.get(i).container == inventory && plain(menu.slots.get(i).getItem(), item)) return i;
        }
        for (int i = StationSides.first(); i < end; i++) {
            if (plain(menu.slots.get(i).getItem(), item)) return i;
        }
        return -1;
    }

    private static int free(AbstractContainerMenu menu, Inventory inventory) {
        for (int i = StationSides.end(menu, inventory); i < menu.slots.size(); i++) {
            if (menu.slots.get(i).container == inventory && menu.slots.get(i).getItem().isEmpty()) return i;
        }
        return -1;
    }

    /** only things the book counts: not damaged, not enchanted, not named */
    private static boolean plain(ItemStack there, ItemStack item) {
        return !there.isEmpty() && ItemStack.isSameItemSameComponents(there, item) && !there.isDamaged() && !there.isEnchanted()
            && !there.has(DataComponents.CUSTOM_NAME);
    }
}

package wf.handson;

import net.minecraft.world.entity.player.Player;
import net.minecraft.world.entity.player.StackedContents;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.RecipeBookMenu;
import net.minecraft.world.inventory.RecipeBookType;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.crafting.CraftingInput;
import net.minecraft.world.item.crafting.CraftingRecipe;
import net.minecraft.world.item.crafting.RecipeHolder;

/** The crafting station's menu read as a recipe book menu (result in slot 0, the grid in 1 to 9), so Hands-On's book can lay recipes in it. */
public final class StationGrid extends RecipeBookMenu<CraftingInput, CraftingRecipe> {
    private final AbstractContainerMenu menu;
    private final Player player;

    public StationGrid(AbstractContainerMenu menu, Player player) {
        super(null, menu.containerId);
        this.menu = menu;
        this.player = player;
        slots.addAll(menu.slots);
    }

    AbstractContainerMenu menu() { return menu; }

    @Override public ItemStack getCarried() { return menu.getCarried(); }

    @Override public void fillCraftSlotsStackedContents(StackedContents contents) {
        for (int i = 1; i <= 9; i++) contents.accountSimpleStack(menu.getSlot(i).getItem());
    }

    @Override public void clearCraftingContent() { }

    @Override public boolean recipeMatches(RecipeHolder<CraftingRecipe> recipe) {
        java.util.List<ItemStack> items = new java.util.ArrayList<>();
        for (int i = 1; i <= 9; i++) items.add(menu.getSlot(i).getItem());
        return recipe.value().matches(CraftingInput.of(3, 3, items), player.level());
    }

    @Override public int getResultSlotIndex() { return 0; }
    @Override public int getGridWidth() { return 3; }
    @Override public int getGridHeight() { return 3; }
    @Override public int getSize() { return 10; }
    @Override public RecipeBookType getRecipeBookType() { return RecipeBookType.CRAFTING; }
    @Override public boolean shouldMoveToInventory(int slot) { return slot != 0; }
    @Override public ItemStack quickMoveStack(Player who, int slot) { return ItemStack.EMPTY; }
    @Override public boolean stillValid(Player who) { return true; }
}

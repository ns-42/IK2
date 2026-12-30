package wf.handson;

import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.Minecraft;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.item.ItemStack;

/** The chests beside the crafting station, as its menu holds them: the slots between the grid and the player's own. */
public final class StationSides {
    private static final int FIRST = 10;
    /** a big store beside the station is looked through this far, no further */
    private static final int MOST = 1080;
    private static AbstractContainerMenu seenMenu;
    private static long seenAt;
    private static List<ItemStack> seen = List.of();

    private StationSides() {
    }

    /** one past the last of them; FIRST when there is no chest */
    public static int end(AbstractContainerMenu menu, Inventory inventory) {
        int last = Math.min(menu.slots.size(), FIRST + MOST);
        for (int i = FIRST; i < last; i++) {
            if (menu.slots.get(i).container == inventory) return i;
        }
        return last;
    }

    public static int first() {
        return FIRST;
    }

    /** what lies in them, looked at once a tick */
    public static List<ItemStack> items(AbstractContainerMenu menu) {
        LocalPlayer player = Minecraft.getInstance().player;
        if (player == null || !WfHandson.stationMenu(menu)) return List.of();
        long now = player.level().getGameTime();
        if (menu != seenMenu || now != seenAt) {
            List<ItemStack> found = new ArrayList<>();
            int end = end(menu, player.getInventory());
            for (int i = FIRST; i < end; i++) {
                ItemStack stack = menu.slots.get(i).getItem();
                if (!stack.isEmpty()) found.add(stack);
            }
            seen = found;
            seenMenu = menu;
            seenAt = now;
        }
        return seen;
    }
}

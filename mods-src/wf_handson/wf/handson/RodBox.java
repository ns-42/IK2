package wf.handson;

import com.pockyl.handson_fishing.rod.RodItem;
import com.pockyl.handson_fishing.rod.RodTackle;
import com.pockyl.handson_fishing.rod.Tackle;
import com.wdiscute.starcatcher.blocks.tacklebox.TackleBoxContainer;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.items.ItemStackHandler;

/** Starcatcher's tackle box working on a Hands-On Fishing rod: its bobber, bait and hook slots are the rod's own. The line stays on the rod. */
public final class RodBox {
    /** The rod's slot for each of the box's slots 1 (bobber), 2 (bait) and 3 (hook). */
    private static final int[] PART = {-1, RodTackle.BOBBER, RodTackle.BAIT, RodTackle.HOOK};

    private RodBox() {}

    public static boolean isRod(ItemStack stack) {
        return !stack.isEmpty() && stack.getItem() instanceof RodItem;
    }

    public static boolean fits(int boxSlot, ItemStack stack) {
        return boxSlot > 0 && boxSlot < PART.length && Tackle.fits(PART[boxSlot], stack);
    }

    /** The rod's parts shown in the box. */
    public static void show(TackleBoxContainer box, ItemStack rod) {
        for (int i = 1; i < PART.length; i++) box.setItem(i, RodTackle.get(rod, PART[i]).copy());
    }

    /** What lies in the box's three slots put on the rod. */
    public static void store(TackleBoxContainer box, ItemStack rod) {
        ItemStackHandler slots = RodTackle.slots(rod);
        for (int i = 1; i < PART.length; i++) {
            ItemStack part = box.getItem(i);
            if (!ItemStack.matches(part, slots.getStackInSlot(PART[i]))) slots.setStackInSlot(PART[i], part.copy());
        }
        show(box, rod);
    }
}

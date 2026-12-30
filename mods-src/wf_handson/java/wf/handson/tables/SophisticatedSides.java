package wf.handson.tables;

import com.leclowndu93150.craftingstationjei.menu.SideContainerWrapper;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.Level;
import net.neoforged.neoforge.items.IItemHandler;
import net.p3pp3rf1y.sophisticatedstorage.block.ChestBlockEntity;
import net.p3pp3rf1y.sophisticatedstorage.block.LimitedBarrelBlockEntity;
import net.p3pp3rf1y.sophisticatedstorage.block.StorageBlockEntity;
import net.p3pp3rf1y.sophisticatedstorage.block.StorageWrapper;

/**
 * 12-30 (user: "make sure that all this interface compatibility stuff works with the sophisticated chests and barrels";
 * the limited barrels need not): Sophisticated Storage beside the crafting station and beside Tinkers' tables.
 */
public final class SophisticatedSides {
    private static final String OURS = "net.p3pp3rf1y.sophisticated";
    private static boolean told;

    private SophisticatedSides() {
    }

    /**
     * The client knows nothing of what lies in a Sophisticated chest or of its upgrades, so its own copy of the chest
     * must not judge what fits there: the crafting station's window keeps the server's list of the contents instead,
     * a way it has for such stores.
     */
    public static void tell() {
        if (told) return;
        told = true;
        SideContainerWrapper.PredictiveOnlyHandlerHook before = SideContainerWrapper.FORCE_CLIENT_CACHE;
        SideContainerWrapper.FORCE_CLIENT_CACHE = handler -> sophisticated(handler) || before.test(handler);
    }

    private static boolean sophisticated(IItemHandler handler) {
        return handler != null && handler.getClass().getName().startsWith(OURS);
    }

    /** may this stand as the chest beside a Tinkers' table? Tinkers has a list of chests and these are not on it */
    public static boolean usable(BlockEntity entity) {
        if (!(entity instanceof StorageBlockEntity store) || entity instanceof LimitedBarrelBlockEntity) return false;
        if (store instanceof ChestBlockEntity chest) {
            store = chest.getMainChestBlockEntity();
            if (store == null) return false;
        }
        // a linked store's size is known to the server alone; both sides must count the same slots
        if (store.isLinkedStorage()) return false;
        Level level = store.getLevel();
        if (level != null && level.isClientSide) {
            StorageWrapper inside = store.getStorageWrapper();
            if (inside.getInventoryForInputOutput().getSlots() != inside.getInventoryHandler().getSlots()) {
                inside.refreshInventoryForInputOutput(); // enlarged since it was last asked
            }
        }
        return true;
    }
}

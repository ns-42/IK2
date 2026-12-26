package wf.steelstorage;

import java.util.function.Supplier;
import net.neoforged.neoforge.common.ModConfigSpec;
import net.p3pp3rf1y.sophisticatedstorage.Config;

/** Sizes of the steel tier, between the pack's gold and diamond values. */
public final class SteelConfig {
    private static final ModConfigSpec.Builder B = new ModConfigSpec.Builder();

    static final Size BACKPACK = size("Backpack", "inventorySlotCount", 96, 144, 4);
    static final Size BARREL = size("Barrel", "inventorySlotCount", 96, 180, 3);
    static final Size LIMITED_1 = size("LimitedBarrelI", "baseSlotLimitMultiplier", 112, 8192, 3);
    static final Size LIMITED_2 = size("LimitedBarrelII", "baseSlotLimitMultiplier", 56, 8192, 3);
    static final Size LIMITED_3 = size("LimitedBarrelIII", "baseSlotLimitMultiplier", 35, 8192, 3);
    static final Size LIMITED_4 = size("LimitedBarrelIV", "baseSlotLimitMultiplier", 28, 8192, 3);
    static final Size CHEST = size("Chest", "inventorySlotCount", 96, 180, 3);
    static final Size SHULKER = size("ShulkerBox", "inventorySlotCount", 96, 180, 3);
    static final Config.Server.TankConfig TANK = new Config.Server.TankConfig(B, "Steel Tank", 96000, 3);
    static final ModConfigSpec SPEC = B.build();

    private SteelConfig() {}

    private static Size size(String name, String key, int slots, int max, int upgrades) {
        B.push(name);
        ModConfigSpec.IntValue a = B.defineInRange(key, slots, 1, max);
        ModConfigSpec.IntValue b = B.defineInRange("upgradeSlotCount", upgrades, 0, 10);
        B.pop();
        return new Size(() -> value(a), () -> value(b));
    }

    /** Before the world's config is there (menus, JEI) the default counts. */
    private static int value(ModConfigSpec.IntValue value) {
        return SPEC != null && SPEC.isLoaded() ? value.get() : value.getDefault();
    }

    record Size(Supplier<Integer> slots, Supplier<Integer> upgrades) {}
}

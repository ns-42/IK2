package wf.steelstorage;

import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.reflect.Method;
import java.util.HashMap;
import java.util.HashSet;
import java.util.IdentityHashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.Supplier;
import net.minecraft.core.cauldron.CauldronInteraction;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.DispenserBlock;
import net.neoforged.fml.ModList;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.wrapper.BackpackWrapper;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.wrapper.IBackpackWrapper;
import net.p3pp3rf1y.sophisticatedbackpacks.init.ModItems;
import net.p3pp3rf1y.sophisticatedstorage.block.DecorationTableBlockEntity;
import net.p3pp3rf1y.sophisticatedstorage.block.TankBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.TankTier;
import net.p3pp3rf1y.sophisticatedstorage.entity.StorageHolderTierUpgradeHandler;
import net.p3pp3rf1y.sophisticatedstorage.item.StorageTierUpgradeItem.TierUpgrade;

/** The steel steps in the Sophisticated mods' own tier tables. */
public final class SteelTiers {
    private static final String[] NAMES = {"BASIC_TO_STEEL", "COPPER_TO_STEEL", "IRON_TO_STEEL", "GOLD_TO_STEEL", "STEEL_TO_DIAMOND", "STEEL_TO_NETHERITE"};
    private static final TierUpgrade[] UPGRADES = new TierUpgrade[NAMES.length];
    @SuppressWarnings("unchecked")
    private static final Map<Object, Object>[] BLOCK_STEPS = new Map[NAMES.length];
    private static TankTier tank;
    private static MethodHandle capabilityWrapper;

    private SteelTiers() {}

    static synchronized TankTier tank() {
        if (tank == null) {
            try {
                Supplier<?> config = () -> SteelConfig.TANK;
                TankTier steel = Raw.constant(TankTier.class, "STEEL", TankTier.values().length, "config", config);
                Raw.list(TankTier.class, steel);
                // Linked tanks save their tier by name.
                if (TankTier.valueOf("STEEL") != steel) throw new IllegalStateException("the steel tank tier is not found by name");
                tank = steel;
            } catch (Exception | LinkageError e) {
                // The next bigger tier: whatever a steel tank holds still fits.
                WfSteelStorage.LOG.error("[wf_steel_storage] the steel tank tier could not be added, steel tanks count as diamond ones", e);
                tank = TankTier.DIAMOND;
            }
        }
        return tank;
    }

    static synchronized TierUpgrade upgrade(int i) {
        if (UPGRADES[i] == null) {
            try {
                Map<Object, Object> steps = new HashMap<>();
                UPGRADES[i] = Raw.constant(TierUpgrade.class, NAMES[i], TierUpgrade.values().length + i, "blockUpgradeDefinitions", steps);
                BLOCK_STEPS[i] = steps;
            } catch (Exception | LinkageError e) {
                WfSteelStorage.LOG.error("[wf_steel_storage] {} could not be added, its item does nothing", NAMES[i], e);
                UPGRADES[i] = TierUpgrade.BASIC;
            }
        }
        return UPGRADES[i];
    }

    /** After every mod has set up: what the gold and diamond upgrades do, with steel in their place. */
    static void link() {
        Map<Object, Object> goldToSteel = new IdentityHashMap<>();
        Map<Object, Object> diamondToSteel = new IdentityHashMap<>();
        for (WfSteelStorage.Step step : WfSteelStorage.STORAGES) {
            Item gold = step.gold().get().asItem(), steel = step.steel().get().asItem(), diamond = step.diamond().get().asItem();
            goldToSteel.put(gold, steel);
            goldToSteel.put(block(gold), block(steel));
            diamondToSteel.put(diamond, steel);
            diamondToSteel.put(block(diamond), block(steel));
        }
        step("placed storages", () -> {
            for (int i = 0; i < NAMES.length; i++) {
                if (BLOCK_STEPS[i] == null) continue;
                Map<Object, Object> source = Raw.get(source(i), "blockUpgradeDefinitions");
                BLOCK_STEPS[i].putAll(follow(i, source, goldToSteel, diamondToSteel));
            }
        });
        step("tanks", () -> {
            Map<TierUpgrade, Map<TankBlock, TankBlock>> tanks = new HashMap<>(Raw.<Map<TierUpgrade, Map<TankBlock, TankBlock>>>getStatic(TierUpgrade.class, "TANK_UPGRADES"));
            for (int i = 0; i < NAMES.length; i++) {
                if (BLOCK_STEPS[i] == null) continue;
                Map<TankBlock, TankBlock> steps = new HashMap<>();
                for (Map.Entry<TankBlock, TankBlock> e : tanks.get(source(i)).entrySet()) {
                    TankBlock from = e.getKey(), to = e.getValue();
                    if (i < 3) to = (TankBlock) goldToSteel.get(to);
                    else if (i == 3) to = (TankBlock) diamondToSteel.get(to);
                    else from = (TankBlock) goldToSteel.get(from);
                    steps.put(from, to);
                }
                tanks.put(UPGRADES[i], steps);
            }
            Raw.setStatic(TierUpgrade.class, "TANK_UPGRADES", tanks);
        });
        step("storages on boats and minecarts", () -> {
            @SuppressWarnings({"unchecked", "rawtypes"})
            Map<TierUpgrade, Map<?, ?>> holders = (Map) StorageHolderTierUpgradeHandler.STORAGE_HOLDER_TIER_UPGRADE_DEFINITIONS;
            for (int i = 0; i < NAMES.length; i++)
                if (BLOCK_STEPS[i] != null) holders.put(UPGRADES[i], follow(i, holders.get(source(i)), goldToSteel, diamondToSteel));
            if (ModList.get().isLoaded("sophisticatedstorageinmotion")) {
                Map<TierUpgrade, Map<?, ?>> entities = Raw.getStatic(
                        Class.forName("net.p3pp3rf1y.sophisticatedstorageinmotion.common.TierUpgradeHandler"), "ENTITY_TIER_UPGRADE_DEFINITIONS");
                for (int i = 0; i < NAMES.length; i++)
                    if (BLOCK_STEPS[i] != null) entities.put(UPGRADES[i], follow(i, entities.get(source(i)), goldToSteel, diamondToSteel));
            }
        });
        step("dispensers and cauldrons", () -> {
            for (WfSteelStorage.Step s : WfSteelStorage.STORAGES) like(s.gold().get().asItem(), s.steel().get().asItem());
            like(ModItems.GOLD_BACKPACK.get(), WfSteelStorage.BACKPACK.get());
        });
        step("decoration table", () -> {
            Set<Item> plain = new HashSet<>(DecorationTableBlockEntity.STORAGES_WIHOUT_TOP_INNER_TRIM);
            plain.add(WfSteelStorage.BARREL_ITEM.get());
            plain.add(WfSteelStorage.LIMITED_1_ITEM.get());
            Raw.setStatic(DecorationTableBlockEntity.class, "STORAGES_WIHOUT_TOP_INNER_TRIM", plain);
        });
        if (ModList.get().isLoaded("sophisticatedstoragecreateintegration")) step("chests on contraptions", CreateLink::chest);
        StringBuilder sizes = new StringBuilder();
        for (int i = 0; i < NAMES.length; i++) sizes.append(' ').append(NAMES[i]).append('=').append(BLOCK_STEPS[i] == null ? "none" : BLOCK_STEPS[i].size());
        WfSteelStorage.LOG.info("[wf_steel_storage] steel tier linked:{}, tank tier {}", sizes, tank());
    }

    private interface Work { void run() throws Exception; }

    private static void step(String what, Work work) {
        try {
            work.run();
        } catch (Exception | LinkageError e) {
            WfSteelStorage.LOG.error("[wf_steel_storage] {}: the steel tier could not be linked", what, e);
        }
    }

    private static Block block(Item item) {
        return ((BlockItem) item).getBlock();
    }

    /** The upgrade a steel one is modelled on. */
    private static TierUpgrade source(int i) {
        return switch (i) {
            case 0 -> TierUpgrade.BASIC_TO_GOLD;
            case 1 -> TierUpgrade.COPPER_TO_GOLD;
            case 2 -> TierUpgrade.IRON_TO_GOLD;
            case 3, 4 -> TierUpgrade.GOLD_TO_DIAMOND;
            default -> TierUpgrade.GOLD_TO_NETHERITE;
        };
    }

    /** To steel: the same start, ending in steel. From steel: the same end, starting from steel. */
    private static Map<Object, Object> follow(int i, Map<?, ?> source, Map<Object, Object> goldToSteel, Map<Object, Object> diamondToSteel) throws Exception {
        Map<Object, Object> out = new HashMap<>();
        for (Map.Entry<?, ?> e : source.entrySet()) {
            if (i < 3) out.put(e.getKey(), Raw.retarget(e.getValue(), goldToSteel));
            else if (i == 3) out.put(e.getKey(), Raw.retarget(e.getValue(), diamondToSteel));
            else if (goldToSteel.containsKey(e.getKey())) out.put(goldToSteel.get(e.getKey()), e.getValue());
        }
        return out;
    }

    private static void like(Item gold, Item steel) {
        var dispense = DispenserBlock.DISPENSER_REGISTRY.get(gold);
        if (dispense != null && !DispenserBlock.DISPENSER_REGISTRY.containsKey(steel)) DispenserBlock.registerBehavior(steel, dispense);
        CauldronInteraction wash = CauldronInteraction.WATER.map().get(gold);
        if (wash != null) CauldronInteraction.WATER.map().putIfAbsent(steel, wash);
    }

    /** The backpack's contents as Sophisticated Backpacks itself looks them up, linked ones included. */
    static IBackpackWrapper backpack(ItemStack stack) {
        try {
            if (capabilityWrapper == null) {
                Method m = ModItems.class.getDeclaredMethod("getCapabilityWrapper", ItemStack.class);
                m.setAccessible(true);
                capabilityWrapper = MethodHandles.lookup().unreflect(m);
            }
            return (IBackpackWrapper) capabilityWrapper.invoke(stack);
        } catch (Throwable t) {
            return BackpackWrapper.fromStack(stack);
        }
    }
}

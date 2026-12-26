package wf.steelstorage;

import com.mojang.logging.LogUtils;
import java.util.List;
import java.util.function.Supplier;
import net.minecraft.core.registries.Registries;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.ItemLike;
import net.minecraft.world.level.block.Block;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.ModContainer;
import net.neoforged.fml.common.Mod;
import net.neoforged.fml.config.ModConfig;
import net.neoforged.fml.event.lifecycle.FMLLoadCompleteEvent;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.capabilities.RegisterCapabilitiesEvent;
import net.neoforged.neoforge.event.BlockEntityTypeAddBlocksEvent;
import net.neoforged.neoforge.items.wrapper.EmptyItemHandler;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredRegister;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.BackpackBlock;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.BackpackItem;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.wrapper.BackpackWrapper;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.wrapper.IBackpackWrapper;
import net.p3pp3rf1y.sophisticatedstorage.block.BarrelBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.ChestBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.LimitedBarrelBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.ShulkerBoxBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.TankBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.TankItemStorageWrapper;
import net.p3pp3rf1y.sophisticatedstorage.init.ModBlocks;
import net.p3pp3rf1y.sophisticatedstorage.item.BarrelBlockItem;
import net.p3pp3rf1y.sophisticatedstorage.item.ChestBlockItem;
import net.p3pp3rf1y.sophisticatedstorage.item.ShulkerBoxItem;
import net.p3pp3rf1y.sophisticatedstorage.item.StorageTierUpgradeItem;
import net.p3pp3rf1y.sophisticatedstorage.item.TankBlockItem;
import org.slf4j.Logger;

/**
 * A steel tier between gold and diamond for Sophisticated Backpacks, Storage and Storage In Motion.
 * The way a tier is added from outside follows Sophisticated Emerald Upgrade by Reggarf (MIT, see LICENSE_sophisticated_emerald_upgrade).
 */
@Mod(WfSteelStorage.ID)
public final class WfSteelStorage {
    public static final String ID = "wf_steel_storage";
    public static final Logger LOG = LogUtils.getLogger();

    public static final DeferredRegister<Block> BLOCKS = DeferredRegister.create(Registries.BLOCK, ID);
    public static final DeferredRegister<Item> ITEMS = DeferredRegister.create(Registries.ITEM, ID);

    public static final DeferredHolder<Block, BackpackBlock> BACKPACK_BLOCK = BLOCKS.register("steel_backpack", () -> new BackpackBlock());
    public static final DeferredHolder<Block, BarrelBlock> BARREL = BLOCKS.register("steel_barrel",
            () -> new BarrelBlock(SteelConfig.BARREL.slots(), SteelConfig.BARREL.upgrades(), 0.0F));
    public static final DeferredHolder<Block, LimitedBarrelBlock> LIMITED_1 = limited(1, SteelConfig.LIMITED_1);
    public static final DeferredHolder<Block, LimitedBarrelBlock> LIMITED_2 = limited(2, SteelConfig.LIMITED_2);
    public static final DeferredHolder<Block, LimitedBarrelBlock> LIMITED_3 = limited(3, SteelConfig.LIMITED_3);
    public static final DeferredHolder<Block, LimitedBarrelBlock> LIMITED_4 = limited(4, SteelConfig.LIMITED_4);
    public static final DeferredHolder<Block, ChestBlock> CHEST = BLOCKS.register("steel_chest",
            () -> new ChestBlock(SteelConfig.CHEST.slots(), SteelConfig.CHEST.upgrades()));
    public static final DeferredHolder<Block, ShulkerBoxBlock> SHULKER = BLOCKS.register("steel_shulker_box",
            () -> new ShulkerBoxBlock(SteelConfig.SHULKER.slots(), SteelConfig.SHULKER.upgrades()));
    public static final DeferredHolder<Block, TankBlock> TANK = BLOCKS.register("steel_tank", () -> new TankBlock(SteelTiers.tank()));

    public static final DeferredHolder<Item, BackpackItem> BACKPACK = ITEMS.register("steel_backpack",
            () -> new BackpackItem(() -> SteelConfig.BACKPACK.slots().get(), () -> SteelConfig.BACKPACK.upgrades().get(), BACKPACK_BLOCK));
    public static final DeferredHolder<Item, BlockItem> BARREL_ITEM = ITEMS.register("steel_barrel", () -> new BarrelBlockItem(BARREL.get()));
    public static final DeferredHolder<Item, BlockItem> LIMITED_1_ITEM = ITEMS.register("limited_steel_barrel_1", () -> new BarrelBlockItem(LIMITED_1.get()));
    public static final DeferredHolder<Item, BlockItem> LIMITED_2_ITEM = ITEMS.register("limited_steel_barrel_2", () -> new BarrelBlockItem(LIMITED_2.get()));
    public static final DeferredHolder<Item, BlockItem> LIMITED_3_ITEM = ITEMS.register("limited_steel_barrel_3", () -> new BarrelBlockItem(LIMITED_3.get()));
    public static final DeferredHolder<Item, BlockItem> LIMITED_4_ITEM = ITEMS.register("limited_steel_barrel_4", () -> new BarrelBlockItem(LIMITED_4.get()));
    public static final DeferredHolder<Item, BlockItem> CHEST_ITEM = ITEMS.register("steel_chest", () -> new ChestBlockItem(CHEST.get()));
    public static final DeferredHolder<Item, BlockItem> SHULKER_ITEM = ITEMS.register("steel_shulker_box", () -> new ShulkerBoxItem(SHULKER.get()));
    public static final DeferredHolder<Item, TankBlockItem> TANK_ITEM = ITEMS.register("steel_tank", () -> new TankBlockItem(TANK.get()));

    public static final DeferredHolder<Item, StorageTierUpgradeItem> BASIC_TO_STEEL = upgrade("basic_to_steel", 0);
    public static final DeferredHolder<Item, StorageTierUpgradeItem> COPPER_TO_STEEL = upgrade("copper_to_steel", 1);
    public static final DeferredHolder<Item, StorageTierUpgradeItem> IRON_TO_STEEL = upgrade("iron_to_steel", 2);
    public static final DeferredHolder<Item, StorageTierUpgradeItem> GOLD_TO_STEEL = upgrade("gold_to_steel", 3);
    public static final DeferredHolder<Item, StorageTierUpgradeItem> STEEL_TO_DIAMOND = upgrade("steel_to_diamond", 4);
    public static final DeferredHolder<Item, StorageTierUpgradeItem> STEEL_TO_NETHERITE = upgrade("steel_to_netherite", 5);

    private static DeferredHolder<Block, LimitedBarrelBlock> limited(int slots, SteelConfig.Size size) {
        return BLOCKS.register("limited_steel_barrel_" + slots, () -> new LimitedBarrelBlock(slots, size.slots(), size.upgrades(), 0.0F));
    }

    private static DeferredHolder<Item, StorageTierUpgradeItem> upgrade(String name, int tier) {
        return ITEMS.register(name + "_tier_upgrade", () -> new StorageTierUpgradeItem(SteelTiers.upgrade(tier)));
    }

    /** Each steel block with the gold and the diamond one it stands between. */
    public record Step(Supplier<? extends ItemLike> gold, Supplier<? extends ItemLike> steel, Supplier<? extends ItemLike> diamond) {}

    public static final List<Step> STORAGES = List.of(
            new Step(ModBlocks.GOLD_BARREL_ITEM, BARREL_ITEM, ModBlocks.DIAMOND_BARREL_ITEM),
            new Step(ModBlocks.LIMITED_GOLD_BARREL_1_ITEM, LIMITED_1_ITEM, ModBlocks.LIMITED_DIAMOND_BARREL_1_ITEM),
            new Step(ModBlocks.LIMITED_GOLD_BARREL_2_ITEM, LIMITED_2_ITEM, ModBlocks.LIMITED_DIAMOND_BARREL_2_ITEM),
            new Step(ModBlocks.LIMITED_GOLD_BARREL_3_ITEM, LIMITED_3_ITEM, ModBlocks.LIMITED_DIAMOND_BARREL_3_ITEM),
            new Step(ModBlocks.LIMITED_GOLD_BARREL_4_ITEM, LIMITED_4_ITEM, ModBlocks.LIMITED_DIAMOND_BARREL_4_ITEM),
            new Step(ModBlocks.GOLD_CHEST_ITEM, CHEST_ITEM, ModBlocks.DIAMOND_CHEST_ITEM),
            new Step(ModBlocks.GOLD_SHULKER_BOX_ITEM, SHULKER_ITEM, ModBlocks.DIAMOND_SHULKER_BOX_ITEM),
            new Step(ModBlocks.GOLD_TANK_ITEM, TANK_ITEM, ModBlocks.DIAMOND_TANK_ITEM));

    public WfSteelStorage(IEventBus bus, ModContainer container) {
        BLOCKS.register(bus);
        ITEMS.register(bus);
        container.registerConfig(ModConfig.Type.SERVER, SteelConfig.SPEC);
        bus.addListener(WfSteelStorage::blockEntities);
        bus.addListener(WfSteelStorage::capabilities);
        bus.addListener(SteelTabs::fill);
        bus.addListener((FMLLoadCompleteEvent event) -> event.enqueueWork(SteelTiers::link));
    }

    private static void blockEntities(BlockEntityTypeAddBlocksEvent event) {
        event.modify(ModBlocks.BARREL_BLOCK_ENTITY_TYPE.get(), BARREL.get());
        event.modify(ModBlocks.LIMITED_BARREL_BLOCK_ENTITY_TYPE.get(), LIMITED_1.get(), LIMITED_2.get(), LIMITED_3.get(), LIMITED_4.get());
        event.modify(ModBlocks.CHEST_BLOCK_ENTITY_TYPE.get(), CHEST.get());
        event.modify(ModBlocks.SHULKER_BOX_BLOCK_ENTITY_TYPE.get(), SHULKER.get());
        event.modify(ModBlocks.TANK_BLOCK_ENTITY_TYPE.get(), TANK.get());
        event.modify(net.p3pp3rf1y.sophisticatedbackpacks.init.ModBlocks.BACKPACK_TILE_TYPE.get(), BACKPACK_BLOCK.get());
    }

    /** The placed blocks get theirs with the block entity types; the items are listed one by one in the Sophisticated mods. */
    private static void capabilities(RegisterCapabilitiesEvent event) {
        event.registerItem(Capabilities.FluidHandler.ITEM, (stack, context) -> TankItemStorageWrapper.getCapability(stack), TANK_ITEM.get());
        event.registerItem(Capabilities.ItemHandler.ITEM, (stack, context) -> {
            IBackpackWrapper wrapper = SteelTiers.backpack(stack);
            return wrapper.getContentsUuid().isEmpty() ? EmptyItemHandler.INSTANCE : wrapper.getInventoryForInputOutput();
        }, BACKPACK.get());
        event.registerItem(Capabilities.FluidHandler.ITEM, (stack, context) ->
                net.p3pp3rf1y.sophisticatedbackpacks.Config.SERVER.itemFluidHandlerEnabled.get()
                        ? BackpackWrapper.getCapabilityFluidHandler(stack).orElse(null) : null, BACKPACK.get());
        event.registerItem(Capabilities.EnergyStorage.ITEM, (stack, context) ->
                (net.neoforged.neoforge.energy.IEnergyStorage) SteelTiers.backpack(stack).getEnergyStorage().orElse(null), BACKPACK.get());
    }
}

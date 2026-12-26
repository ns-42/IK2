package wf.steelstorage;

import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.BlockEntityWithoutLevelRenderer;
import net.minecraft.client.renderer.Sheets;
import net.minecraft.client.resources.model.BuiltInModel;
import net.minecraft.client.resources.model.Material;
import net.minecraft.client.resources.model.ModelResourceLocation;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.ItemLike;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.ModList;
import net.neoforged.fml.common.Mod;
import net.neoforged.fml.event.lifecycle.FMLClientSetupEvent;
import net.neoforged.neoforge.client.event.ModelEvent;
import net.neoforged.neoforge.client.event.RegisterColorHandlersEvent;
import net.neoforged.neoforge.client.extensions.common.IClientItemExtensions;
import net.neoforged.neoforge.client.extensions.common.RegisterClientExtensionsEvent;
import net.neoforged.neoforge.client.model.data.ModelData;
import net.neoforged.neoforge.common.util.Lazy;
import net.p3pp3rf1y.sophisticatedbackpacks.backpack.wrapper.BackpackWrapper;
import net.p3pp3rf1y.sophisticatedbackpacks.client.render.BackpackItemStackRenderer;
import net.p3pp3rf1y.sophisticatedstorage.block.BarrelBlock;
import net.p3pp3rf1y.sophisticatedstorage.block.BarrelBlockClientExtensions;
import net.p3pp3rf1y.sophisticatedstorage.client.render.ChestItemRenderer;
import net.p3pp3rf1y.sophisticatedstorage.client.render.ShulkerBoxItemRenderer;
import net.p3pp3rf1y.sophisticatedstorage.client.render.TankItemRenderer;
import net.p3pp3rf1y.sophisticatedstorage.init.ModBlocks;

/** Looks: the sprites are Sophisticated's own textures, turned steel by the game while it builds its atlases (assets/minecraft/atlases). */
@Mod(value = WfSteelStorage.ID, dist = Dist.CLIENT)
public final class SteelClient {
    public static final Material CHEST = chest("");
    public static final Material CHEST_LEFT = chest("left_");
    public static final Material CHEST_RIGHT = chest("right_");
    public static final Material SHULKER = new Material(Sheets.SHULKER_SHEET, sophisticated("entity/shulker_box/gold_tier_steel"));

    public SteelClient(IEventBus bus) {
        bus.addListener(SteelClient::extensions);
        bus.addListener(SteelClient::blockColors);
        bus.addListener(SteelClient::itemColors);
        bus.addListener(SteelClient::models);
        bus.addListener((FMLClientSetupEvent event) -> {
            if (ModList.get().isLoaded("curios")) event.enqueueWork(() -> CuriosLink.renderer());
        });
    }

    private static ResourceLocation sophisticated(String path) {
        return ResourceLocation.fromNamespaceAndPath("sophisticatedstorage", path);
    }

    private static Material chest(String side) {
        return new Material(Sheets.CHEST_SHEET, sophisticated("entity/chest/" + side + "gold_tier_steel"));
    }

    private static BarrelBlock[] barrels() {
        return new BarrelBlock[]{WfSteelStorage.BARREL.get(), WfSteelStorage.LIMITED_1.get(), WfSteelStorage.LIMITED_2.get(),
                WfSteelStorage.LIMITED_3.get(), WfSteelStorage.LIMITED_4.get()};
    }

    private static void extensions(RegisterClientExtensionsEvent event) {
        event.registerItem(TankItemRenderer.getItemRenderProperties(), WfSteelStorage.TANK_ITEM.get());
        event.registerItem(ChestItemRenderer.getItemRenderProperties(), WfSteelStorage.CHEST_ITEM.get());
        event.registerItem(ShulkerBoxItemRenderer.getItemRenderProperties(), WfSteelStorage.SHULKER_ITEM.get());
        for (BarrelBlock barrel : barrels()) event.registerBlock(new BarrelBlockClientExtensions(barrel), barrel);
        event.registerItem(new IClientItemExtensions() {
            private final Lazy<BlockEntityWithoutLevelRenderer> renderer = Lazy.of(() -> new BackpackItemStackRenderer(
                    Minecraft.getInstance().getBlockEntityRenderDispatcher(), Minecraft.getInstance().getEntityModels()));

            @Override
            public BlockEntityWithoutLevelRenderer getCustomRenderer() {
                return renderer.get();
            }
        }, WfSteelStorage.BACKPACK.get());
    }

    /** Dyes and woods: the same colours the gold block would have in this place. */
    private static void blockColors(RegisterColorHandlersEvent.Block event) {
        var colors = event.getBlockColors();
        for (WfSteelStorage.Step step : WfSteelStorage.STORAGES) {
            Block gold = Block.byItem(step.gold().get().asItem()), steel = Block.byItem(step.steel().get().asItem());
            if (steel == WfSteelStorage.TANK.get()) continue;
            BlockState as = gold.defaultBlockState();
            event.register((state, level, pos, tint) -> colors.getColor(as, level, pos, tint), steel);
        }
        BlockState as = net.p3pp3rf1y.sophisticatedbackpacks.init.ModBlocks.GOLD_BACKPACK.get().defaultBlockState();
        event.register((state, level, pos, tint) -> colors.getColor(as, level, pos, tint), WfSteelStorage.BACKPACK_BLOCK.get());
    }

    private static void itemColors(RegisterColorHandlersEvent.Item event) {
        var colors = event.getItemColors();
        event.register((stack, tint) -> tint < 1000 || tint > 1001 ? -1 : colors.getColor(stack.transmuteCopy(ModBlocks.GOLD_BARREL_ITEM.get()), tint),
                WfSteelStorage.BARREL_ITEM.get(), WfSteelStorage.LIMITED_1_ITEM.get(), WfSteelStorage.LIMITED_2_ITEM.get(),
                WfSteelStorage.LIMITED_3_ITEM.get(), WfSteelStorage.LIMITED_4_ITEM.get());
        event.register((stack, tint) -> tint == 0 ? BackpackWrapper.fromStack(stack).getMainColor()
                : tint == 1 ? BackpackWrapper.fromStack(stack).getAccentColor() : -1, (ItemLike) WfSteelStorage.BACKPACK.get());
    }

    /** The tank item is drawn by Sophisticated's tank renderer, which needs a built-in model. */
    private static void models(ModelEvent.ModifyBakingResult event) {
        event.getModels().computeIfPresent(ModelResourceLocation.inventory(WfSteelStorage.TANK_ITEM.getId()), (at, model) ->
                new BuiltInModel(model.getTransforms(), model.getOverrides(), model.getParticleIcon(ModelData.EMPTY), model.usesBlockLight()));
    }
}

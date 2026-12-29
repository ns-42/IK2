package wf.bronze;

import com.kipti.bnb.content.decoration.grating.GratingBlock;
import com.kipti.bnb.content.decoration.grating.GratingPanelBlock;
import com.kipti.bnb.content.decoration.grating.GratingPanelBlockItem;
import com.kipti.bnb.content.decoration.grating.GratingPanelCTBehaviour;
import com.kipti.bnb.content.decoration.truss.TrussBlock;
import com.kipti.bnb.content.decoration.truss.TrussBlockModel;
import com.kipti.bnb.content.decoration.truss.TrussShaftBlock;
import com.simibubi.create.AllBlocks;
import com.simibubi.create.content.decoration.encasing.EncasingRegistry;
import com.simibubi.create.content.decoration.palettes.ConnectedGlassPaneBlock;
import com.simibubi.create.content.decoration.palettes.WindowBlock;
import com.simibubi.create.foundation.block.IBE;
import com.simibubi.create.foundation.block.connected.AllCTTypes;
import com.simibubi.create.foundation.block.connected.CTSpriteShiftEntry;
import com.simibubi.create.foundation.block.connected.CTSpriteShifter;
import com.simibubi.create.foundation.block.connected.CTType;
import com.simibubi.create.foundation.block.connected.GlassPaneCTBehaviour;
import com.simibubi.create.foundation.block.connected.HorizontalCTBehaviour;
import com.simibubi.create.foundation.block.connected.SimpleCTBehaviour;
import com.simibubi.create.foundation.data.CreateRegistrate;
import com.simibubi.create.foundation.data.SharedProperties;
import com.tterrag.registrate.util.entry.BlockEntry;
import dev.engine_room.flywheel.lib.model.baked.PartialModel;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.material.MapColor;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.event.BlockEntityTypeAddBlocksEvent;
import net.neoforged.neoforge.event.BuildCreativeModeTabContentsEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import wf.bronze.client.BronzeTrussPipeModel;

/** Bronze twins of the industrial iron blocks of Create, Bits 'n' Bobs and Design n' Decor, all registered here; no mixins.
 *  Each group is on its own: when another mod changes its classes, that group is missing and an error is logged. */
@Mod("wf_bronze")
public class WfBronze {
    public static final Logger LOG = LoggerFactory.getLogger("wf_bronze");
    static final CreateRegistrate REG = CreateRegistrate.create("wf_bronze");
    /** blocks whose block entity type belongs to another mod */
    static final List<BlockEntry<? extends Block>> WITH_ENTITY = new ArrayList<>();
    static final List<BlockEntry<? extends Block>> TAB = new ArrayList<>();
    public static BlockEntry<TrussBlock> TRUSS;
    public static BlockEntry<BronzeTrussPipeBlock> TRUSS_PIPE;

    public WfBronze(IEventBus bus) {
        // Registrate puts every item into the search tab by itself; the game fills that tab from the others, so the item is there twice and the creative inventory crashes
        REG.defaultCreativeTab((ResourceKey<CreativeModeTab>) null);
        part("windows", WfBronze::windows);
        part("grating", WfBronze::grating);
        part("truss", WfBronze::truss);
        part("cogwheels", () -> Cogs.cogs());
        part("encased flanged cogwheels", () -> Cogs.flanged());
        part("encased piston pole", () -> Cogs.pole());
        part("Design n' Decor pieces", () -> Decor.register());
        part("Create Deco encasings", () -> Encasing.register(bus));
        REG.registerEventListeners(bus);
        bus.addListener(Encasing::shiftOut);
        bus.addListener(WfBronze::blockEntities);
        bus.addListener(WfBronze::tabs);
    }

    private static void part(String name, Runnable r) {
        try { r.run(); } catch (Throwable t) { LOG.error("[wf_bronze] {} not registered", name, t); }
    }

    public static ResourceLocation rl(String p) { return ResourceLocation.fromNamespaceAndPath("wf_bronze", p); }

    static CTSpriteShiftEntry shift(CTType type, String name) {
        return CTSpriteShifter.getCT(type, rl("block/" + name), rl("block/" + name + "_connected"));
    }

    static BlockBehaviour.Properties seeThrough(BlockBehaviour.Properties p) {
        return p.isValidSpawn((s, l, b, e) -> false).isRedstoneConductor((s, l, b) -> false)
            .isSuffocating((s, l, b) -> false).isViewBlocking((s, l, b) -> false);
    }

    /** a picture the game builds from another mod's industrial iron one, see assets/minecraft/atlases/blocks.json */
    static CTSpriteShiftEntry shift(CTType type, String ns, String name) {
        return CTSpriteShifter.getCT(type, ResourceLocation.fromNamespaceAndPath(ns, "block/" + name + "_bronze"),
            ResourceLocation.fromNamespaceAndPath(ns, "block/" + name + "_connected_bronze"));
    }

    static CTSpriteShiftEntry casing() {
        return CTSpriteShifter.getCT(AllCTTypes.OMNIDIRECTIONAL, ResourceLocation.parse("alloyed:block/bronze_casing"),
            ResourceLocation.parse("alloyed:block/bronze_casing_connected"));
    }

    static Block casingBlock() { return BuiltInRegistries.BLOCK.get(ResourceLocation.parse("alloyed:bronze_casing")); }

    static <T extends Block> BlockEntry<T> tab(BlockEntry<T> b) { TAB.add(b); return b; }

    private static void windows() {
        tab(REG.block("bronze_arched_window", p -> new WindowBlock(p, false))
            .onRegister(CreateRegistrate.connectedTextures(() -> new HorizontalCTBehaviour(shift(AllCTTypes.RECTANGLE, "create", "palettes/industrial_iron_window"))))
            .addLayer(() -> RenderType::cutoutMipped)
            .initialProperties(() -> Blocks.GLASS)
            .properties(WfBronze::seeThrough)
            .simpleItem().register());
        tab(REG.block("bronze_arched_window_pane", ConnectedGlassPaneBlock::new)
            .onRegister(CreateRegistrate.connectedTextures(() -> new GlassPaneCTBehaviour(shift(AllCTTypes.RECTANGLE, "create", "palettes/industrial_iron_window"))))
            .addLayer(() -> RenderType::cutoutMipped)
            .initialProperties(() -> Blocks.GLASS_PANE)
            .simpleItem().register());
    }

    private static void grating() {
        tab(REG.block("bronze_grating", GratingBlock::new)
            .properties(p -> seeThrough(p.mapColor(MapColor.METAL).strength(0.6F, 6.0F).sound(SoundType.METAL).noOcclusion()))
            .onRegister(CreateRegistrate.connectedTextures(() -> new SimpleCTBehaviour(shift(AllCTTypes.OMNIDIRECTIONAL, "bits_n_bobs", "industrial_grating"))))
            .addLayer(() -> RenderType::cutout)
            .simpleItem().register());
        tab(REG.block("bronze_grating_panel", GratingPanelBlock::new)
            .properties(p -> seeThrough(p.mapColor(MapColor.METAL).strength(0.6F, 6.0F).sound(SoundType.METAL).noOcclusion()))
            .onRegister(CreateRegistrate.connectedTextures(() -> new GratingPanelCTBehaviour(shift(AllCTTypes.OMNIDIRECTIONAL, "bits_n_bobs", "industrial_grating"))))
            .addLayer(() -> RenderType::cutout)
            .item(GratingPanelBlockItem::new).build().register());
    }

    private static void truss() {
        PartialModel model = PartialModel.of(rl("block/bronze_truss"));
        TRUSS = tab(REG.block("bronze_truss", TrussBlock::new)
            .initialProperties(SharedProperties::stone)
            .properties(p -> p.mapColor(MapColor.METAL).sound(SoundType.METAL).isSuffocating((s, l, b) -> false)
                .isViewBlocking((s, l, b) -> false).noOcclusion())
            .onRegister(CreateRegistrate.blockModel(() -> TrussBlockModel::new))
            .addLayer(() -> RenderType::cutout)
            .item(BronzeTrussItem::new).build().register());
        WITH_ENTITY.add(REG.block("bronze_truss_shaft", p -> new TrussShaftBlock(p, TRUSS::get))
            .initialProperties(SharedProperties::stone)
            .properties(p -> p.noOcclusion().mapColor(MapColor.TERRACOTTA_ORANGE))
            .addLayer(() -> RenderType::cutout)
            .transform(EncasingRegistry.addVariantTo(AllBlocks.SHAFT))
            .onRegister(CreateRegistrate.blockModel(() -> TrussBlockModel::new))
            .register());
        TRUSS_PIPE = REG.block("bronze_truss_pipe", BronzeTrussPipeBlock::new)
            .initialProperties(SharedProperties::copperMetal)
            .properties(p -> p.noOcclusion())
            .addLayer(() -> RenderType::cutoutMipped)
            .onRegister(CreateRegistrate.blockModel(() -> BronzeTrussPipeModel.around(model)))
            .register();
        WITH_ENTITY.add(TRUSS_PIPE);
    }

    private static void blockEntities(BlockEntityTypeAddBlocksEvent e) {
        for (BlockEntry<? extends Block> b : WITH_ENTITY) {
            try {
                if (b.get() instanceof IBE<?> ibe) e.modify(ibe.getBlockEntityType(), b.get());
            } catch (Throwable t) { LOG.error("[wf_bronze] block entity of {}", b.getId(), t); }
        }
    }

    private static void tabs(BuildCreativeModeTabContentsEvent e) {
        if (!e.getTabKey().location().equals(ResourceLocation.fromNamespaceAndPath("create", "palettes"))) return;
        for (BlockEntry<? extends Block> b : TAB) {
            try { e.accept(b.get()); } catch (RuntimeException x) { LOG.error("[wf_bronze] tab: {}", b.getId(), x); }
        }
    }
}

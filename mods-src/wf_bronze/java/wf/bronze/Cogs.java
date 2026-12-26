package wf.bronze;

import com.kipti.bnb.content.kinetics.encased_blocks.cogwheel.BnbEncasedFlangedCogBlock;
import com.kipti.bnb.content.kinetics.encased_blocks.piston_pole.EncasedPistonExtensionPoleBlock;
import com.kipti.bnb.foundation.EncasedBlockList;
import com.kipti.bnb.foundation.client.GenericBlockEntityRenderModels;
import com.kipti.bnb.registry.client.BnbPartialModels;
import com.kipti.bnb.registry.content.blocks.BnbKineticBlocks;
import com.kipti.bnb.registry.content.blocks.encased.BnbEncasedBlockLists;
import com.simibubi.create.AllBlocks;
import com.simibubi.create.content.decoration.encasing.EncasableBlock;
import com.simibubi.create.content.decoration.encasing.EncasedCTBehaviour;
import com.simibubi.create.content.decoration.encasing.EncasingRegistry;
import com.simibubi.create.content.kinetics.simpleRelays.encased.EncasedCogCTBehaviour;
import com.simibubi.create.content.kinetics.simpleRelays.encased.EncasedCogwheelBlock;
import com.simibubi.create.foundation.data.CreateRegistrate;
import com.simibubi.create.foundation.data.SharedProperties;
import com.tterrag.registrate.util.entry.BlockEntry;
import dev.engine_room.flywheel.lib.model.baked.PartialModel;
import dev.lopyluna.dndecor.content.blocks.cogs.DnDCogWheelBlock;
import dev.lopyluna.dndecor.content.blocks.cogs.DnDCogwheelBlockItem;
import java.lang.reflect.Field;
import java.util.Arrays;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.core.Direction;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.material.MapColor;

/** Bronze cogwheels (Design n' Decor's), encased flanged cogwheels and the encased piston pole (Bits 'n' Bobs'). */
final class Cogs {
    private Cogs() { }

    static void cogs() {
        PartialModel small = PartialModel.of(WfBronze.rl("block/bronze_cogwheel/block_shaftless"));
        PartialModel large = PartialModel.of(WfBronze.rl("block/large_bronze_cogwheel/block_shaftless"));
        for (boolean big : new boolean[] {false, true})
            WfBronze.WITH_ENTITY.add(WfBronze.tab(WfBronze.REG.block(big ? "large_bronze_cogwheel" : "bronze_cogwheel", p -> new DnDCogWheelBlock(big ? large : small, big, p))
                .initialProperties(SharedProperties::softMetal)
                .properties(p -> p.noOcclusion().sound(SoundType.COPPER).mapColor(MapColor.TERRACOTTA_ORANGE))
                .addLayer(() -> RenderType::cutoutMipped)
                .item(DnDCogwheelBlockItem::new).build().register()));
    }

    static void flanged() {
        for (boolean big : new boolean[] {false, true}) {
            var cog = big ? BnbKineticBlocks.LARGE_FLANGED_COGWHEEL : BnbKineticBlocks.SMALL_FLANGED_COGWHEEL;
            WfBronze.WITH_ENTITY.add(WfBronze.REG.block(big ? "bronze_encased_large_flanged_cogwheel" : "bronze_encased_flanged_cogwheel",
                    p -> new BnbEncasedFlangedCogBlock(p, big, WfBronze::casingBlock, cog::get))
                .initialProperties(SharedProperties::stone)
                .properties(p -> p.noOcclusion().mapColor(MapColor.TERRACOTTA_ORANGE))
                .addLayer(() -> RenderType::cutoutMipped)
                .onRegister(CreateRegistrate.connectedTextures(() -> new EncasedCogCTBehaviour(WfBronze.casing())))
                .onRegister(CreateRegistrate.casingConnectivity((b, cc) -> cc.make(b, WfBronze.casing(), (s, f) ->
                    f.getAxis() == s.getValue(EncasedCogwheelBlock.AXIS) && !s.getValue(f.getAxisDirection() == Direction.AxisDirection.POSITIVE
                        ? EncasedCogwheelBlock.TOP_SHAFT : EncasedCogwheelBlock.BOTTOM_SHAFT))))
                .transform(EncasingRegistry.addVariantTo(cog))
                .onRegister(GenericBlockEntityRenderModels.model(big ? BnbPartialModels.ENCASED_LARGE_FLANGED_COGWHEEL_BLOCK : BnbPartialModels.ENCASED_FLANGED_COGWHEEL_BLOCK))
                .register());
        }
    }

    /** Pistons ask Bits 'n' Bobs' own list whether a block is an encased pole, so the bronze one has to be on it. */
    static void pole() {
        try {
            Field f = EncasedBlockList.class.getDeclaredField("values");
            f.setAccessible(true);
            BlockEntry<?>[] old = (BlockEntry<?>[]) f.get(BnbEncasedBlockLists.ENCASED_PISTON_EXTENSION_POLE);
            BlockEntry<?>[] more = Arrays.copyOf(old, old.length + 1);
            more[old.length] = WfBronze.REG.block("bronze_encased_piston_extension_pole", p -> new EncasedPistonExtensionPoleBlock(p, WfBronze::casingBlock))
                .initialProperties(() -> Blocks.PISTON_HEAD)
                .properties(p -> p.sound(SoundType.SCAFFOLDING).mapColor(MapColor.TERRACOTTA_ORANGE).forceSolidOn())
                .onRegister(CreateRegistrate.connectedTextures(() -> new EncasedCTBehaviour(WfBronze.casing())))
                .onRegister(CreateRegistrate.casingConnectivity((b, cc) -> cc.make(b, WfBronze.casing(), (s, d) ->
                    d.getAxis() != s.getValue(EncasedPistonExtensionPoleBlock.FACING).getAxis())))
                .transform(EncasingRegistry.addVariantTo(Cogs::plainPole))
                .register();
            f.set(BnbEncasedBlockLists.ENCASED_PISTON_EXTENSION_POLE, more);
        } catch (ReflectiveOperationException x) { throw new IllegalStateException(x); }
    }

    @SuppressWarnings("unchecked")
    private static <T extends Block & EncasableBlock> T plainPole() { return (T) (Object) AllBlocks.PISTON_EXTENSION_POLE.get(); }
}

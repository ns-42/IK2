package wf.bronze;

import com.simibubi.create.foundation.block.connected.AllCTTypes;
import com.simibubi.create.foundation.block.connected.CTSpriteShiftEntry;
import com.simibubi.create.foundation.block.connected.RotatedPillarCTBehaviour;
import com.simibubi.create.foundation.data.CreateRegistrate;
import com.simibubi.create.foundation.data.SharedProperties;
import com.tterrag.registrate.util.nullness.NonNullSupplier;
import dev.lopyluna.dndecor.content.blocks.LargeChain;
import dev.lopyluna.dndecor.content.blocks.WrenchConnectedPillarBlock;
import dev.lopyluna.dndecor.content.blocks.boiler.BoilerBlock;
import dev.lopyluna.dndecor.content.blocks.bolt.BoltBlock;
import dev.lopyluna.dndecor.content.blocks.catwalk.CatwalkBlock;
import dev.lopyluna.dndecor.content.blocks.catwalk.CatwalkCTBehaviour;
import dev.lopyluna.dndecor.content.blocks.frontlight.FrontlightBlock;
import dev.lopyluna.dndecor.content.blocks.lamp.LampBlock;
import dev.lopyluna.dndecor.register.DnDecorSoundTypes;
import dev.lopyluna.dndecor.register.DnDecorTags;
import dev.lopyluna.dndecor.register.helpers.list_providers.MaterialTypeProvider.MetalType;
import java.util.function.Supplier;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.ItemLike;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.material.MapColor;

/** The pieces Design n' Decor makes of every metal, in bronze. Creating the metal type also puts bronze on the list its text
 *  plates look through (a bronze ingot on a text plate). This runs after Design n' Decor has built its own blocks, so
 *  that mod registers nothing extra. */
final class Decor {
    private Decor() { }

    private static MetalType bronze() {
        Supplier<Block> block = () -> BuiltInRegistries.BLOCK.get(ResourceLocation.parse("alloyed:bronze_block"));
        NonNullSupplier<ItemLike> ingot = () -> BuiltInRegistries.ITEM.get(ResourceLocation.parse("alloyed:bronze_ingot"));
        return new MetalType("Bronze", SoundType.COPPER, block, MapColor.TERRACOTTA_ORANGE, ingot, DnDecorTags.commonItemTag("ingots/bronze"));
    }

    static void register() {
        MapColor gray = MapColor.TERRACOTTA_ORANGE;
        MetalType metal = bronze();
        for (String b : new String[] {"cross", "dash", "dot", "flat"})
            WfBronze.tab(WfBronze.REG.block("bronze_" + b + "_bolt", BoltBlock::new).initialProperties(SharedProperties::netheriteMetal)
                .properties(p -> p.mapColor(gray)).simpleItem().register());
        WfBronze.WITH_ENTITY.add(WfBronze.tab(WfBronze.REG.block("bronze_boiler", p -> new BoilerBlock(metal, p)).initialProperties(SharedProperties::softMetal)
            .addLayer(() -> RenderType::cutout).properties(p -> p.sound(SoundType.COPPER).mapColor(gray)).simpleItem().register()));
        WfBronze.tab(WfBronze.REG.block("bronze_floor", Block::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.sound(SoundType.COPPER).mapColor(gray)).simpleItem().register());
        WfBronze.tab(WfBronze.REG.block("bronze_frontlight", FrontlightBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.noOcclusion().sound(SoundType.COPPER_BULB).mapColor(gray).lightLevel(FrontlightBlock::getLight))
            .addLayer(() -> RenderType::cutoutMipped).simpleItem().register());
        WfBronze.tab(WfBronze.REG.block("bronze_lamp", LampBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.sound(SoundType.COPPER_BULB).mapColor(gray).lightLevel(LampBlock::getLight)).simpleItem().register());
        WfBronze.tab(WfBronze.REG.block("bronze_walkway", CatwalkBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.noOcclusion().sound(SoundType.COPPER_GRATE).mapColor(gray)).addLayer(() -> RenderType::cutoutMipped)
            .onRegister(CreateRegistrate.connectedTextures(() -> new CatwalkCTBehaviour(new CTSpriteShiftEntry[] {
                omni("catwalks/bronze_catwalk"), omni("catwalks/bronze_catwalk_bottom"), omni("catwalks/bronze_catwalk_inner")})))
            .simpleItem().register());
        WfBronze.tab(WfBronze.REG.block("bronze_siding", WrenchConnectedPillarBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.mapColor(gray).sound(SoundType.COPPER))
            .onRegister(CreateRegistrate.connectedTextures(() -> new RotatedPillarCTBehaviour(
                WfBronze.shift(AllCTTypes.RECTANGLE, "dndecor", "sheet_metals/bronze"), omni("sheet_metals/bronze_top"))))
            .simpleItem().register());
        WfBronze.tab(WfBronze.REG.block("large_bronze_chain", LargeChain::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.sound(DnDecorSoundTypes.CHAIN_HEAVY).mapColor(gray)).addLayer(() -> RenderType::cutout).simpleItem().register());
    }

    private static CTSpriteShiftEntry omni(String name) { return WfBronze.shift(AllCTTypes.OMNIDIRECTIONAL, "dndecor", name); }
}

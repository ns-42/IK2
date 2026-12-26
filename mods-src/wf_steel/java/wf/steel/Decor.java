package wf.steel;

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

/** The pieces Design n' Decor makes of every metal, in steel. Creating the metal type also puts steel on the list its text
 *  plates look through (a steel ingot on a text plate). This runs after Design n' Decor has built its own blocks, so
 *  that mod registers nothing extra. */
final class Decor {
    private Decor() { }

    private static MetalType steel() {
        Supplier<Block> block = () -> BuiltInRegistries.BLOCK.get(ResourceLocation.parse("alloyed:steel_block"));
        NonNullSupplier<ItemLike> ingot = () -> BuiltInRegistries.ITEM.get(ResourceLocation.parse("alloyed:steel_ingot"));
        return new MetalType("Steel", SoundType.NETHERITE_BLOCK, block, MapColor.COLOR_GRAY, ingot, DnDecorTags.commonItemTag("ingots/steel"));
    }

    static void register() {
        MapColor gray = MapColor.COLOR_GRAY;
        MetalType metal = steel();
        for (String b : new String[] {"cross", "dash", "dot", "flat"})
            WfSteel.tab(WfSteel.REG.block("steel_" + b + "_bolt", BoltBlock::new).initialProperties(SharedProperties::netheriteMetal)
                .properties(p -> p.mapColor(gray)).simpleItem().register());
        WfSteel.WITH_ENTITY.add(WfSteel.tab(WfSteel.REG.block("steel_boiler", p -> new BoilerBlock(metal, p)).initialProperties(SharedProperties::softMetal)
            .addLayer(() -> RenderType::cutout).properties(p -> p.sound(SoundType.NETHERITE_BLOCK).mapColor(gray)).simpleItem().register()));
        WfSteel.tab(WfSteel.REG.block("steel_floor", Block::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.sound(SoundType.NETHERITE_BLOCK).mapColor(gray)).simpleItem().register());
        WfSteel.tab(WfSteel.REG.block("steel_frontlight", FrontlightBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.noOcclusion().sound(SoundType.COPPER_BULB).mapColor(gray).lightLevel(FrontlightBlock::getLight))
            .addLayer(() -> RenderType::cutoutMipped).simpleItem().register());
        WfSteel.tab(WfSteel.REG.block("steel_lamp", LampBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.sound(SoundType.COPPER_BULB).mapColor(gray).lightLevel(LampBlock::getLight)).simpleItem().register());
        WfSteel.tab(WfSteel.REG.block("steel_walkway", CatwalkBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.noOcclusion().sound(SoundType.COPPER_GRATE).mapColor(gray)).addLayer(() -> RenderType::cutoutMipped)
            .onRegister(CreateRegistrate.connectedTextures(() -> new CatwalkCTBehaviour(new CTSpriteShiftEntry[] {
                omni("catwalks/industrial_catwalk"), omni("catwalks/industrial_catwalk_bottom"), omni("catwalks/industrial_catwalk_inner")})))
            .simpleItem().register());
        WfSteel.tab(WfSteel.REG.block("steel_siding", WrenchConnectedPillarBlock::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.mapColor(gray).sound(SoundType.NETHERITE_BLOCK))
            .onRegister(CreateRegistrate.connectedTextures(() -> new RotatedPillarCTBehaviour(
                WfSteel.shift(AllCTTypes.RECTANGLE, "dndecor", "sheet_metals/industrial"), omni("sheet_metals/industrial_top"))))
            .simpleItem().register());
        WfSteel.tab(WfSteel.REG.block("large_steel_chain", LargeChain::new).initialProperties(SharedProperties::softMetal)
            .properties(p -> p.sound(DnDecorSoundTypes.CHAIN_HEAVY).mapColor(gray)).addLayer(() -> RenderType::cutout).simpleItem().register());
    }

    private static CTSpriteShiftEntry omni(String name) { return WfSteel.shift(AllCTTypes.OMNIDIRECTIONAL, "dndecor", name); }
}

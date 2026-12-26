package wf.steel;

import com.github.talrey.createdeco.BlockRegistry;
import com.github.talrey.createdeco.api.Catwalks;
import com.github.talrey.createdeco.api.Supports;
import com.github.talrey.createdeco.connected.CatwalkCTBehaviour;
import com.simibubi.create.foundation.block.connected.AllCTTypes;
import com.simibubi.create.foundation.block.connected.CTSpriteShiftEntry;
import com.simibubi.create.foundation.block.connected.CTSpriteShifter;
import com.simibubi.create.foundation.data.CreateRegistrate;
import net.minecraft.resources.ResourceLocation;

/** Create Deco 2.2 puts a shaft or a pipe inside a clicked catwalk or support, but only registers those blocks for its own six
 *  metals. Its own classes, for steel; its catwalk and support look them up by the metal's name. */
final class Encasing {
    private Encasing() { }
    private static final String METAL = "steel";

    static void register() {
        BlockRegistry.CATWALK_SHAFT_ENCASING.put(METAL, Catwalks.buildEncasing(WfSteel.REG, METAL)
            .onRegister(CreateRegistrate.connectedTextures(() -> new CatwalkCTBehaviour(top()))).register());
        BlockRegistry.CATWALK_PIPE_ENCASING.put(METAL, Catwalks.buildPipeEncasing(WfSteel.REG, METAL)
            .onRegister(CreateRegistrate.connectedTextures(() -> new CatwalkCTBehaviour(top()))).register());
        BlockRegistry.CATWALK_GLASS_PIPE_ENCASING.put(METAL, Catwalks.buildGlassPipeEncasing(WfSteel.REG, METAL)
            .onRegister(CreateRegistrate.connectedTextures(() -> new CatwalkCTBehaviour(top()))).register());
        BlockRegistry.SUPPORT_SHAFT_ENCASING.put(METAL, Supports.buildEncasing(WfSteel.REG, METAL).register());
        BlockRegistry.SUPPORT_PIPE_ENCASING.put(METAL, Supports.buildPipeEncasing(WfSteel.REG, METAL).register());
        WfSteel.WITH_ENTITY.add(BlockRegistry.CATWALK_SHAFT_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.CATWALK_PIPE_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.CATWALK_GLASS_PIPE_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.SUPPORT_SHAFT_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.SUPPORT_PIPE_ENCASING.get(METAL));
    }

    private static CTSpriteShiftEntry top() {
        return CTSpriteShifter.getCT(AllCTTypes.OMNIDIRECTIONAL, ResourceLocation.parse("alloyed:block/steel_catwalk"),
            ResourceLocation.parse("alloyed:block/steel_catwalk_connected"));
    }
}

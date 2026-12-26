package wf.bronze;

import com.github.talrey.createdeco.BlockRegistry;
import com.github.talrey.createdeco.api.Catwalks;
import com.github.talrey.createdeco.api.Supports;

/** Create Deco 2.2 puts a shaft or a pipe inside a clicked catwalk or support, but only registers those blocks for its own six
 *  metals. Its own classes, for bronze; its catwalk and support look them up by the metal's name. */
final class Encasing {
    private Encasing() { }
    private static final String METAL = "bronze";

    static void register() {
        BlockRegistry.CATWALK_SHAFT_ENCASING.put(METAL, Catwalks.buildEncasing(WfBronze.REG, METAL).register());
        BlockRegistry.CATWALK_PIPE_ENCASING.put(METAL, Catwalks.buildPipeEncasing(WfBronze.REG, METAL).register());
        BlockRegistry.CATWALK_GLASS_PIPE_ENCASING.put(METAL, Catwalks.buildGlassPipeEncasing(WfBronze.REG, METAL).register());
        BlockRegistry.SUPPORT_SHAFT_ENCASING.put(METAL, Supports.buildEncasing(WfBronze.REG, METAL).register());
        BlockRegistry.SUPPORT_PIPE_ENCASING.put(METAL, Supports.buildPipeEncasing(WfBronze.REG, METAL).register());
        WfBronze.WITH_ENTITY.add(BlockRegistry.CATWALK_SHAFT_ENCASING.get(METAL));
        WfBronze.WITH_ENTITY.add(BlockRegistry.CATWALK_PIPE_ENCASING.get(METAL));
        WfBronze.WITH_ENTITY.add(BlockRegistry.CATWALK_GLASS_PIPE_ENCASING.get(METAL));
        WfBronze.WITH_ENTITY.add(BlockRegistry.SUPPORT_SHAFT_ENCASING.get(METAL));
        WfBronze.WITH_ENTITY.add(BlockRegistry.SUPPORT_PIPE_ENCASING.get(METAL));
    }
}

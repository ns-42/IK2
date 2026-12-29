package wf.steel;

import com.github.talrey.createdeco.BlockRegistry;
import com.github.talrey.createdeco.api.Catwalks;
import com.github.talrey.createdeco.api.Supports;
import com.github.talrey.createdeco.connected.SpriteShifts;
import com.simibubi.create.foundation.block.connected.AllCTTypes;
import com.simibubi.create.foundation.block.connected.CTSpriteShiftEntry;
import com.simibubi.create.foundation.block.connected.CTSpriteShifter;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.registries.RegisterEvent;

/** Create Deco 2.2 puts a shaft or a pipe inside a clicked catwalk or support, but only registers those blocks for its own six
 *  metals. Its own classes, for steel; its catwalk and support look them up by the metal's name.
 *
 *  Connected texture of the catwalk floor: Create Deco's builders already wrap the model once, with the entry its table
 *  SpriteShifts.CATWALK_TOPS holds for the metal (none for steel). Until 1.1.0 a second wrapper with the steel entry was added
 *  here. On the two pipe blocks that made three wrappers (pipe attachments, Deco's, ours), and Create's
 *  BakedModelWrapperWithData only asks ONE wrapper below itself for model data, so the pipe attachments never got theirs:
 *  the pipe was drawn as its bare middle piece ("little blobs", 12-28). So the steel entry has to sit in Deco's table while
 *  OUR blocks register, and Deco's one wrapper does the job.
 *
 *  ... and ONLY then. 1.1.1 put it there in a HIGHEST-priority listener and left it. NeoForge hands a mod-bus event to all
 *  mods priority by priority, so that ran before any mod registered a block; Alloyed's own steel catwalk is built with the
 *  same Deco builder (metal "steel") and adds its own connected-texture wrapper, so it then had two that both moved the
 *  floor's texture coordinates: moved twice they point at nothing, the plain steel catwalk was invisible (12-29).
 *  Now: in at normal priority right before Registrate's listener on our bus, out right after it. */
final class Encasing {
    private Encasing() { }
    private static final String METAL = "steel";

    static void register(IEventBus bus) {
        BlockRegistry.CATWALK_SHAFT_ENCASING.put(METAL, Catwalks.buildEncasing(WfSteel.REG, METAL).register());
        BlockRegistry.CATWALK_PIPE_ENCASING.put(METAL, Catwalks.buildPipeEncasing(WfSteel.REG, METAL).register());
        BlockRegistry.CATWALK_GLASS_PIPE_ENCASING.put(METAL, Catwalks.buildGlassPipeEncasing(WfSteel.REG, METAL).register());
        BlockRegistry.SUPPORT_SHAFT_ENCASING.put(METAL, Supports.buildEncasing(WfSteel.REG, METAL).register());
        BlockRegistry.SUPPORT_PIPE_ENCASING.put(METAL, Supports.buildPipeEncasing(WfSteel.REG, METAL).register());
        WfSteel.WITH_ENTITY.add(BlockRegistry.CATWALK_SHAFT_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.CATWALK_PIPE_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.CATWALK_GLASS_PIPE_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.SUPPORT_SHAFT_ENCASING.get(METAL));
        WfSteel.WITH_ENTITY.add(BlockRegistry.SUPPORT_PIPE_ENCASING.get(METAL));
        // normal priority, added BEFORE WfSteel calls REG.registerEventListeners: runs in our turn, just ahead of our blocks
        bus.addListener(Encasing::shiftIn);
    }

    private static boolean shiftIsOurs;

    private static void shiftIn(RegisterEvent e) {
        if (!e.getRegistryKey().equals(Registries.BLOCK)) return;
        try {
            shiftIsOurs = SpriteShifts.CATWALK_TOPS.putIfAbsent(METAL, top()) == null;
        } catch (Throwable t) {
            WfSteel.LOG.error("[wf_steel] connected texture of the steel catwalk encasings", t);
        }
    }

    /** WfSteel adds this AFTER REG.registerEventListeners: our blocks are registered, nobody else may find the entry */
    static void shiftOut(RegisterEvent e) {
        if (!e.getRegistryKey().equals(Registries.BLOCK) || !shiftIsOurs) return;
        try {
            SpriteShifts.CATWALK_TOPS.remove(METAL);
        } catch (Throwable t) {
            WfSteel.LOG.error("[wf_steel] connected texture of the steel catwalk encasings", t);
        }
        shiftIsOurs = false;
    }

    private static CTSpriteShiftEntry top() {
        return CTSpriteShifter.getCT(AllCTTypes.OMNIDIRECTIONAL, ResourceLocation.parse("alloyed:block/steel_catwalk"),
            ResourceLocation.parse("alloyed:block/steel_catwalk_connected"));
    }
}

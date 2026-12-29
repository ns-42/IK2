package wf.bronze;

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
 *  metals. Its own classes, for bronze; its catwalk and support look them up by the metal's name.
 *
 *  Connected texture of the catwalk floor (1.0.1): Create Deco's builders wrap the model once, with the entry its table
 *  SpriteShifts.CATWALK_TOPS holds for the metal; there is none for bronze, so these floors did not join. A second wrapper
 *  of our own is no way out for the two pipe blocks (see wf_steel's Encasing: three wrappers, the pipe loses its rims), so
 *  the bronze entry (wf_core's sheet, the one its plain bronze catwalk uses) sits in Deco's table exactly while OUR blocks
 *  register: in at normal priority right before Registrate's listener on our bus, out right after it. Never longer:
 *  wf_core's plain bronze catwalk is built with the same Deco builder and has its own wrapper; with both, its floor would
 *  be remapped twice and vanish, as Alloyed's steel catwalk did on 12-29. */
final class Encasing {
    private Encasing() { }
    private static final String METAL = "bronze";

    static void register(IEventBus bus) {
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
        // normal priority, added BEFORE WfBronze calls REG.registerEventListeners: runs in our turn, just ahead of our blocks
        bus.addListener(Encasing::shiftIn);
    }

    private static boolean shiftIsOurs;

    private static void shiftIn(RegisterEvent e) {
        if (!e.getRegistryKey().equals(Registries.BLOCK)) return;
        try {
            shiftIsOurs = SpriteShifts.CATWALK_TOPS.putIfAbsent(METAL, top()) == null;
        } catch (Throwable t) {
            WfBronze.LOG.error("[wf_bronze] connected texture of the bronze catwalk encasings", t);
        }
    }

    /** WfBronze adds this AFTER REG.registerEventListeners: our blocks are registered, nobody else may find the entry */
    static void shiftOut(RegisterEvent e) {
        if (!e.getRegistryKey().equals(Registries.BLOCK) || !shiftIsOurs) return;
        try {
            SpriteShifts.CATWALK_TOPS.remove(METAL);
        } catch (Throwable t) {
            WfBronze.LOG.error("[wf_bronze] connected texture of the bronze catwalk encasings", t);
        }
        shiftIsOurs = false;
    }

    /** the same entry wf_core's WfCatwalks.top("bronze") makes (Create keeps one object per pair of pictures) */
    private static CTSpriteShiftEntry top() {
        return CTSpriteShifter.getCT(AllCTTypes.OMNIDIRECTIONAL, ResourceLocation.parse("wf_core:block/palettes/catwalks/bronze_catwalk"),
            ResourceLocation.parse("wf_core:block/palettes/catwalks/bronze_catwalk_connected"));
    }
}

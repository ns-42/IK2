package wf.tweaks.dread.client;

import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.HorseModel;
import net.minecraft.client.model.geom.builders.CubeDeformation;
import net.minecraft.client.model.geom.builders.LayerDefinition;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import wf.tweaks.perf.WfPerf;

/**
 * Ice and Fire Butchery (GPL-3.0; read, never copied) draws carcasses and trophy heads by picking single parts, by name,
 * out of the model the living mob is drawn with. Two of its mobs stand on vanilla layers, and there a resource pack's
 * animated model (Fresh Animations) keeps the old part names but moves the boxes elsewhere: the part called head is
 * empty, the add-on says "Empty trophy head geometry" and never draws that item again. So the butchery gets a model no
 * resource pack has touched, and the living mob keeps its animation:
 *  - Dread thrall: Ice and Fire's own model, which is also the one the add-on's cuts and hooks are written for (the
 *    skeleton model WfThrallRenderer uses calls its parts differently);
 *  - Dread knight's horse: the vanilla horse, built here from its definition. Packs change what the game's layer list
 *    hands out, not what is baked directly.
 */
public final class WfPlainModels {
    /** the model of the thrall renderer that WfThrallRenderer stands in for; set whenever the renderers are built */
    static EntityModel<?> thrall;
    private static EntityModel<?> horse;

    private WfPlainModels() {
    }

    /** the model the butchery should take its parts from */
    public static EntityModel<?> of(LivingEntityRenderer<?, ?> renderer) {
        EntityModel<?> model = renderer.getModel();
        if (!WfPerf.plainTrophies) {
            return model;
        }
        try {
            if (renderer instanceof WfThrallRenderer) {
                return thrall != null ? thrall : model;
            }
            if (model != null && model.getClass() == HorseModel.class) {
                if (horse == null) {
                    horse = horse();
                }
                return horse;
            }
        } catch (Throwable t) {
            System.out.println("[wf_tweaks] dread: no plain model for a carcass (" + t + ")");
        }
        return model;
    }

    static EntityModel<?> horse() {
        return new HorseModel<>(LayerDefinition.create(HorseModel.createBodyMesh(CubeDeformation.NONE), 64, 64).bakeRoot());
    }
}

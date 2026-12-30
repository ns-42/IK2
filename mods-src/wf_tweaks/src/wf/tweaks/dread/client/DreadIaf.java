package wf.tweaks.dread.client;

import com.google.common.collect.ImmutableMap;
import com.iafenvoy.iceandfire.render.model.BipedBaseModel;
import com.iafenvoy.uranus.client.model.AdvancedModelBox;
import com.iafenvoy.uranus.client.model.TabulaModelRenderUtils;
import com.iafenvoy.uranus.client.model.basic.BasicModelPart;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.Map;
import java.util.Set;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.client.model.geom.builders.CubeDeformation;
import net.minecraft.client.model.geom.builders.CubeListBuilder;
import net.minecraft.client.model.geom.builders.LayerDefinition;
import net.minecraft.client.model.geom.builders.MeshDefinition;
import net.minecraft.client.model.geom.builders.PartDefinition;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.Mob;
import wf.tweaks.dread.WfDread;
import wf.tweaks.perf.WfPerf;

/**
 * The part that names Ice and Fire (LGPL-3.0) and uranus (MIT) classes; read, never copied.
 * 1. The thrall's renderer is replaced by one that draws the vanilla skeleton model with the thrall's own pictures.
 *    The thrall model has exactly the skeleton's boxes and 64x32 layout, so the picture fits, and because it is the
 *    vanilla skeleton layer the resource pack's skeleton animation moves it. Knight, lich and ghoul carry pieces of
 *    their own (cloak, crown, robe, hood, claws) on 128x64 pictures that no vanilla model has, so they keep the
 *    mod's renderer.
 * 2. For knight, lich and ghoul a HumanoidModel is built from the mod's model, box for box, so Ragdollified can draw
 *    their ragdoll with every piece in its place.
 */
final class DreadIaf {
    private static final String[] NAMES = {"head", "hat", "body", "right_arm", "left_arm", "right_leg", "left_leg"};

    private DreadIaf() {
    }

    static Map<EntityType<?>, EntityRenderer<?>> apply(EntityRendererProvider.Context context, Map<EntityType<?>, EntityRenderer<?>> made) {
        if (WfPerf.dreadRagdoll) {
            for (String id : new String[] {WfDread.KNIGHT, WfDread.LICH, WfDread.GHOUL}) {
                try {
                    EntityType<?> type = WfDread.type(id);
                    EntityRenderer<?> renderer = type == null ? null : made.get(type);
                    if (renderer instanceof LivingEntityRenderer<?, ?> living && living.getModel() instanceof BipedBaseModel<?> biped) {
                        WfDreadClient.RAGDOLL.put(id, convert(biped));
                    }
                } catch (Throwable t) {
                    System.out.println("[wf_tweaks] dread: no ragdoll model for " + id + " (" + t + ")");
                }
            }
        }
        if (!WfPerf.dreadAnim) {
            return null;
        }
        EntityType<?> thrall = WfDread.type(WfDread.THRALL);
        if (thrall == null || !made.containsKey(thrall)) {
            return null;
        }
        EntityRenderer<?> ours = new WfThrallRenderer(context);
        WfPlainModels.thrall = made.get(thrall) instanceof LivingEntityRenderer<?, ?> own ? own.getModel() : null;
        ImmutableMap.Builder<EntityType<?>, EntityRenderer<?>> out = ImmutableMap.builder();
        for (Map.Entry<EntityType<?>, EntityRenderer<?>> e : made.entrySet()) {
            out.put(e.getKey(), e.getKey() == thrall ? ours : e.getValue());
        }
        System.out.println("[wf_tweaks] dread: the thrall is drawn on the skeleton model; ragdoll models for " + WfDreadClient.RAGDOLL.keySet());
        return out.build();
    }

    /** a HumanoidModel with the same boxes, picture size and attached pieces as one of the mod's two-legged models */
    static HumanoidModel<Mob> convert(BipedBaseModel<?> model) {
        AdvancedModelBox[] parts = {model.head, model.headware, model.body, model.armRight, model.armLeft, model.legRight, model.legLeft};
        Set<Object> limbs = Collections.newSetFromMap(new IdentityHashMap<>());
        for (AdvancedModelBox part : parts) {
            if (part != null) {
                limbs.add(part);
            }
        }
        MeshDefinition mesh = new MeshDefinition();
        PartDefinition root = mesh.getRoot();
        for (int i = 0; i < parts.length; i++) {
            if (parts[i] == null) {
                root.addOrReplaceChild(NAMES[i], CubeListBuilder.create(), PartPose.ZERO);
            } else {
                add(root, NAMES[i], parts[i], limbs, 0);
            }
        }
        int w = model.texWidth > 0 ? model.texWidth : 64;
        int h = model.texHeight > 0 ? model.texHeight : 32;
        return new HumanoidModel<>(LayerDefinition.create(mesh, w, h).bakeRoot());
    }

    private static void add(PartDefinition parent, String name, AdvancedModelBox box, Set<Object> limbs, int depth) {
        CubeListBuilder cubes = CubeListBuilder.create();
        if (box.cubeList != null) {
            for (TabulaModelRenderUtils.ModelBox cube : box.cubeList) {
                if (cube == null) {
                    continue;
                }
                cubes.texOffs(box.textureOffsetX, box.textureOffsetY).mirror(box.mirror)
                    .addBox(cube.posX1, cube.posY1, cube.posZ1, cube.posX2 - cube.posX1, cube.posY2 - cube.posY1, cube.posZ2 - cube.posZ1,
                        new CubeDeformation(grow(cube)));
            }
        }
        PartDefinition made = parent.addOrReplaceChild(name, cubes, PartPose.offsetAndRotation(
            box.defaultPositionX, box.defaultPositionY, box.defaultPositionZ, box.defaultRotationX, box.defaultRotationY, box.defaultRotationZ));
        if (depth >= 8 || box.childModels == null) {
            return;
        }
        int n = 0;
        for (BasicModelPart child : box.childModels) {
            // head, arms and legs hang under the body in the mod's models; in a HumanoidModel they stand beside it
            if (child instanceof AdvancedModelBox extra && !limbs.contains(extra)) {
                add(made, "wf_extra_" + n++, extra, limbs, depth + 1);
            }
        }
    }

    /** how far a box was grown on every side: the mod keeps only the grown corners */
    private static float grow(TabulaModelRenderUtils.ModelBox cube) {
        float min = Float.POSITIVE_INFINITY;
        if (cube.quads != null) {
            for (TabulaModelRenderUtils.TexturedQuad quad : cube.quads) {
                if (quad == null || quad.vertexPositions == null) {
                    continue;
                }
                for (TabulaModelRenderUtils.PositionTextureVertex v : quad.vertexPositions) {
                    if (v != null && v.position != null) {
                        min = Math.min(min, v.position.x);
                    }
                }
            }
        }
        float g = cube.posX1 - min;
        return Float.isFinite(g) && Math.abs(g) <= 4.0F ? g : 0.0F;
    }
}

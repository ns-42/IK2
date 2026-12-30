package wf.tweaks.ragfix.client;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.Minecraft;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.LivingEntity;
import net.neoforged.fml.ModList;
import org.joml.Vector3f;

/**
 * What a ragdoll cut from a Citadel-family model needs beside its boxes. Ice and Fire classes are named only in WfIafRag,
 * which is touched only when that mod is there.
 */
public final class WfRagLook {
    private static final class Mods {
        static final boolean IAF = ModList.get().isLoaded("iceandfire");
    }

    /** pictures drawn over the body's own one (a troll's weapon, a male dragon's markings, dragon armour), by the dead mob's id */
    private static final Map<Integer, List<RenderType>> OVER = new ConcurrentHashMap<>();

    private WfRagLook() {
    }

    /** adds what the mob's renderer draws from other models (the hydra's heads); the map may be changed */
    static void complete(LivingEntity entity, EntityModel<?> model, Map<String, ModelPart> roots) {
        if (Mods.IAF) {
            try {
                WfIafRag.complete(entity, model, roots);
            } catch (Throwable t) {
                WfRagFix.say("complete:" + entity.getType(), "ragdolls: " + entity.getType() + " stays without its extra parts (" + t + ")");
            }
        }
    }

    /** remembers the pictures over this dead mob's body */
    static void remember(LivingEntity entity) {
        if (!Mods.IAF) {
            return;
        }
        try {
            List<RenderType> over = WfIafRag.over(entity);
            if (OVER.size() > 256) {
                OVER.clear();
            }
            if (over.isEmpty()) {
                OVER.remove(entity.getId());
            } else {
                OVER.put(entity.getId(), over);
            }
            WfIafRag.watch(entity);
        } catch (Throwable t) {
            WfRagFix.say("over:" + entity.getType(), "ragdolls: " + entity.getType() + " is drawn without its overlays (" + t + ")");
        }
    }

    static void tick() {
        if (Mods.IAF) {
            try {
                WfIafRag.tick();
            } catch (Throwable t) {
                WfRagFix.say("tick", "ragdolls: dragons that are being harvested are not watched (" + t + ")");
            }
        }
    }

    public static List<RenderType> over(int id) {
        return OVER.getOrDefault(id, List.of());
    }

    /**
     * True for a dead mob whose own body stays in the world and is used there (a dragon, for its scales, bones and
     * blood). Such a body is hidden only as long as its ragdoll lies there.
     */
    public static boolean keepsItsBody(int id) {
        if (!Mods.IAF) {
            return false;
        }
        try {
            Entity entity = Minecraft.getInstance().level == null ? null : Minecraft.getInstance().level.getEntity(id);
            return entity != null && WfIafRag.keepsItsBody(entity);
        } catch (Throwable t) {
            return false;
        }
    }

    /** for bodies much larger than a horse: how far from the trunk the ground has to be known, in blocks; 0 = leave it */
    public static int reach(List<com.raiiiden.ragdollified.GenericRig.Part> parts, float scale) {
        float far = 0.0F;
        for (com.raiiiden.ragdollified.GenericRig.Part p : parts) {
            float half = (float) Math.sqrt(p.hx() * p.hx() + p.hy() * p.hy() + p.hz() * p.hz());
            far = Math.max(far, Math.max(Math.abs(p.ox()), Math.max(Math.abs(p.oy()), Math.abs(p.oz()))) + half);
        }
        far *= scale;
        return far <= 4.0F || !Float.isFinite(far) ? 0 : Math.min(12, (int) Math.ceil(far) + 1);
    }

    /**
     * Baby size of models that shrink themselves while drawing: the length of all edges as drawn against the length of all
     * edges as read. Lengths do not change with the pose, so the animation of the moment does not matter.
     */
    static float babySize(EntityModel<?> model, Map<String, ModelPart> roots) {
        try {
            Edges drawn = new Edges();
            model.renderToBuffer(new PoseStack(), drawn, 0, 0, -1);
            Edges read = new Edges();
            for (ModelPart root : roots.values()) {
                root.render(new PoseStack(), read, 0, 0, -1);
            }
            float size = (float) (drawn.sum / read.sum);
            return read.sum > 0.0 && size >= 0.2F && size <= 1.0F ? size : 1.0F;
        } catch (Throwable t) {
            return 1.0F;
        }
    }

    private static final class Edges implements VertexConsumer {
        private final Vector3f last = new Vector3f();
        private int n;
        double sum;

        @Override
        public VertexConsumer addVertex(float x, float y, float z) {
            if ((n++ & 3) != 0) {
                sum += last.distance(x, y, z);
            }
            last.set(x, y, z);
            return this;
        }

        @Override
        public VertexConsumer setColor(int r, int g, int b, int a) {
            return this;
        }

        @Override
        public VertexConsumer setUv(float u, float v) {
            return this;
        }

        @Override
        public VertexConsumer setUv1(int u, int v) {
            return this;
        }

        @Override
        public VertexConsumer setUv2(int u, int v) {
            return this;
        }

        @Override
        public VertexConsumer setNormal(float x, float y, float z) {
            return this;
        }
    }
}

package wf.handson;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.math.Axis;
import com.pockyl.diegesis.api.scene.SlotBinding;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;
import net.minecraft.client.Minecraft;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.client.renderer.block.model.BakedQuad;
import net.minecraft.client.resources.model.BakedModel;
import net.minecraft.core.Direction;
import net.minecraft.util.RandomSource;
import net.minecraft.world.item.ItemDisplayContext;
import net.minecraft.world.item.ItemStack;
import org.joml.Matrix4f;
import org.joml.Vector3f;

/**
 * Hands-On's stations lay an item down as if it were a flat picture (or half a block high). An item with a body of its own, as this
 * pack's weapons are, sank into the table: it is lifted until its lowest point rests on it. Flat items and blocks stay as they are.
 */
public final class Lying {
    private static final float NONE = Float.NaN;
    /** How far below its middle a model reaches, at size 1: [0] lying on its back, [1] standing. */
    private static final Map<BakedModel, float[]> DEPTHS = new WeakHashMap<>();
    private static boolean said;

    private Lying() {
    }

    /** The height to add for a stack drawn at this size, in the scene's pixels. */
    public static float lift(ItemStack stack, SlotBinding.ItemDisplay display, float size, ClientLevel level) {
        if (stack.isEmpty() || display != SlotBinding.ItemDisplay.FLAT && display != SlotBinding.ItemDisplay.UPRIGHT) return 0.0F;
        try {
            BakedModel model = Minecraft.getInstance().getItemRenderer().getModel(stack, level, null, 0);
            boolean block = model.isGui3d();
            boolean onBack = display == SlotBinding.ItemDisplay.FLAT && !block;
            float depth = DEPTHS.computeIfAbsent(model, Lying::measure)[onBack ? 0 : 1];
            if (Float.isNaN(depth)) return 0.0F;
            float middle = onBack ? 0.07F : block ? size * 0.25F : size * 0.5F;
            float lowest = middle + depth * size;
            // A flat picture goes a hair under the face by design, and is left there.
            if (lowest > -0.1F) return 0.0F;
            if (!said) {
                said = true;
                WfHandson.LOG.info("[wf_handson] items with a body rest on the table: {}", stack.getItem() + " lifted by " + (0.03F - lowest));
            }
            return Math.min(size, 0.03F - lowest);
        } catch (RuntimeException | LinkageError e) {
            return 0.0F;
        }
    }

    private static float[] measure(BakedModel model) {
        return new float[] {lowest(model, true), lowest(model, false)};
    }

    private static float lowest(BakedModel model, boolean onBack) {
        // Drawn by code of its own (shields, tridents): there is no shape to measure.
        if (model.isCustomRenderer()) return NONE;
        PoseStack pose = new PoseStack();
        if (onBack) pose.mulPose(Axis.XP.rotationDegrees(-90.0F));
        BakedModel drawn = model.applyTransform(ItemDisplayContext.FIXED, pose, false);
        if (drawn.isCustomRenderer()) return NONE;
        pose.translate(-0.5F, -0.5F, -0.5F);
        Matrix4f matrix = pose.last().pose();
        float low = under(drawn.getQuads(null, null, RandomSource.create(42L)), matrix, Float.POSITIVE_INFINITY);
        for (Direction side : Direction.values()) low = under(drawn.getQuads(null, side, RandomSource.create(42L)), matrix, low);
        return low == Float.POSITIVE_INFINITY ? NONE : low;
    }

    private static float under(List<BakedQuad> quads, Matrix4f matrix, float low) {
        Vector3f point = new Vector3f();
        for (BakedQuad quad : quads) {
            int[] data = quad.getVertices();
            int stride = data.length / 4;
            for (int corner = 0; corner < 4; corner++) {
                int at = corner * stride;
                matrix.transformPosition(Float.intBitsToFloat(data[at]), Float.intBitsToFloat(data[at + 1]), Float.intBitsToFloat(data[at + 2]), point);
                low = Math.min(low, point.y);
            }
        }
        return low;
    }
}

package wf.handson;

import com.mojang.blaze3d.platform.NativeImage;
import com.mojang.blaze3d.vertex.PoseStack;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.block.model.BakedQuad;
import net.minecraft.client.renderer.texture.TextureAtlasSprite;
import net.minecraft.client.resources.model.BakedModel;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.util.RandomSource;
import net.minecraft.world.item.ItemDisplayContext;
import net.minecraft.world.item.ItemStack;

/**
 * The picture of a Tinkers' axe, put together from the front faces of its model. Hands On Extras' chopping block builds its axe from the
 * one texture a model names for its break particles; a Tinkers' tool has a texture for each part, so that gave a plain slab.
 */
public final class AxePicture {
    public static final int SIZE = 16;
    private static boolean said;

    /** One cell of the picture: which texture of the block atlas it is painted with, and where on the atlas. */
    public record Cell(int column, int row, float u, float v) {}
    public record Picture(TextureAtlasSprite base, List<Cell> cells) {}

    private AxePicture() {
    }

    public static boolean mine(ItemStack stack) {
        return !stack.isEmpty() && BuiltInRegistries.ITEM.getKey(stack.getItem()).getNamespace().equals("tconstruct");
    }

    public static Picture of(ItemStack stack) {
        Minecraft minecraft = Minecraft.getInstance();
        BakedModel model = minecraft.getItemRenderer().getModel(stack, minecraft.level, minecraft.player, 0);
        if (!said) {
            said = true;
            WfHandson.LOG.info("[wf_handson] chopping block axe: {}", BuiltInRegistries.ITEM.getKey(stack.getItem()) + ", model "
                + model.getClass().getName() + ", 3D " + model.isGui3d() + ", particle " + model.getParticleIcon().contents().name());
        }
        BakedModel gui = model.applyTransform(ItemDisplayContext.GUI, new PoseStack(), false);
        Picture picture = read(gui);
        return picture != null ? picture : read(model);
    }

    private static Picture read(BakedModel model) {
        List<BakedQuad> front = new ArrayList<>();
        for (BakedQuad quad : model.getQuads(null, null, RandomSource.create(42L))) if (faces(quad)) front.add(quad);
        if (front.isEmpty()) return null;
        float[][] found = new float[SIZE * SIZE][];
        for (BakedQuad quad : front) paint(quad, found);
        List<Cell> cells = new ArrayList<>();
        for (int i = 0; i < found.length; i++) if (found[i] != null) cells.add(new Cell(i % SIZE, i / SIZE, found[i][0], found[i][1]));
        // A full square is no picture of an axe.
        if (cells.size() < 8 || cells.size() > SIZE * SIZE * 9 / 10) return null;
        return new Picture(front.get(0).getSprite(), cells);
    }

    private static float at(int[] v, int vertex, int value) {
        return Float.intBitsToFloat(v[vertex * (v.length / 4) + value]);
    }

    /** Flat towards the viewer, with some width. */
    private static boolean faces(BakedQuad quad) {
        int[] v = quad.getVertices();
        float z = at(v, 0, 2);
        if (z < 0.5F) return false;
        for (int i = 1; i < 4; i++) if (Math.abs(at(v, i, 2) - z) > 1.0E-3F) return false;
        return Math.abs(at(v, 0, 0) - at(v, 2, 0)) > 1.0E-3F && Math.abs(at(v, 0, 1) - at(v, 2, 1)) > 1.0E-3F;
    }

    private static void paint(BakedQuad quad, float[][] found) {
        int[] v = quad.getVertices();
        float x0 = 9, x1 = -9, y0 = 9, y1 = -9;
        for (int i = 0; i < 4; i++) {
            x0 = Math.min(x0, at(v, i, 0));
            x1 = Math.max(x1, at(v, i, 0));
            y0 = Math.min(y0, at(v, i, 1));
            y1 = Math.max(y1, at(v, i, 1));
        }
        // Edges one and three of the face give the steps of u and v over x and y, also when the texture lies turned.
        float ax = at(v, 1, 0) - at(v, 0, 0), ay = at(v, 1, 1) - at(v, 0, 1), bx = at(v, 3, 0) - at(v, 0, 0), by = at(v, 3, 1) - at(v, 0, 1);
        float det = ax * by - ay * bx;
        if (Math.abs(det) < 1.0E-7F) return;
        float au = at(v, 1, 4) - at(v, 0, 4), av = at(v, 1, 5) - at(v, 0, 5), bu = at(v, 3, 4) - at(v, 0, 4), bv = at(v, 3, 5) - at(v, 0, 5);
        TextureAtlasSprite sprite = quad.getSprite();
        for (int row = 0; row < SIZE; row++) {
            for (int column = 0; column < SIZE; column++) {
                float x = (column + 0.5F) / SIZE, y = 1.0F - (row + 0.5F) / SIZE;
                if (x < x0 || x > x1 || y < y0 || y > y1) continue;
                float dx = x - at(v, 0, 0), dy = y - at(v, 0, 1);
                float a = (dx * by - dy * bx) / det, b = (ax * dy - ay * dx) / det;
                float u = at(v, 0, 4) + a * au + b * bu, w = at(v, 0, 5) + a * av + b * bv;
                if (solid(sprite, u, w)) found[row * SIZE + column] = new float[]{u, w};
            }
        }
    }

    private static boolean solid(TextureAtlasSprite sprite, float u, float v) {
        float across = (u - sprite.getU0()) / (sprite.getU1() - sprite.getU0()), down = (v - sprite.getV0()) / (sprite.getV1() - sprite.getV0());
        if (across < 0 || across > 1 || down < 0 || down > 1) return false;
        int width = sprite.contents().width(), height = sprite.contents().height();
        NativeImage image = sprite.contents().getOriginalImage();
        int x = Math.min(width - 1, (int) (across * width)), y = Math.min(height - 1, (int) (down * height));
        return image.getPixelRGBA(x, y) >>> 24 >= 128;
    }
}

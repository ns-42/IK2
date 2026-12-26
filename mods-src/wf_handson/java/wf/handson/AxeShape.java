package wf.handson;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import net.minecraft.client.renderer.texture.TextureAtlasSprite;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;

/** Hands a Tinkers' axe to Hands On Extras' axe drawing (Axe3D) in the form it keeps its own shapes in: a list of cells, handle down. */
public final class AxeShape {
    private static final float HALF = (float) Math.sqrt(0.5);
    private static ItemStack last = ItemStack.EMPTY;
    private static ItemStack none = ItemStack.EMPTY;
    private static float[][] lastCells;
    private static boolean broken;

    private AxeShape() {
    }

    /** Null: let the mod build its own shape. */
    public static Boolean take(ItemStack stack) {
        if (broken || stack == null || !AxePicture.mine(stack)) return null;
        try {
            Class<?> axe = Class.forName("com.handsonextras.client.Axe3D");
            Field cells = field(axe, "lI");
            if (lastCells != null && cells.get(null) == lastCells && ItemStack.isSameItemSameComponents(stack, last)) return Boolean.TRUE;
            AxePicture.Picture picture = ItemStack.isSameItemSameComponents(stack, none) ? null : AxePicture.of(stack);
            if (picture == null) {
                // No picture to be had: a plain iron axe instead of a slab.
                none = stack.copy();
                Method own = axe.getDeclaredMethod("II", ItemStack.class);
                own.setAccessible(true);
                return (Boolean) own.invoke(null, new ItemStack(Items.IRON_AXE));
            }
            Shape shape = shape(picture);
            field(axe, "II").set(null, stack.copy());
            field(axe, "I1l").set(null, null);
            field(axe, "sprite").set(null, picture.base());
            field(axe, "I1").set(null, TextureAtlasSprite.class.getMethod("getU0"));
            field(axe, "l1").set(null, TextureAtlasSprite.class.getMethod("getU1"));
            field(axe, "IIl").set(null, TextureAtlasSprite.class.getMethod("getV0"));
            field(axe, "lIl").set(null, TextureAtlasSprite.class.getMethod("getV1"));
            field(axe, "Il").setFloat(null, shape.side);
            field(axe, "ll").setFloat(null, shape.grip);
            cells.set(null, shape.cells);
            last = stack.copy();
            lastCells = shape.cells;
            WfHandson.LOG.info("[wf_handson] chopping block axe drawn from {} cells", shape.cells.length);
            return Boolean.TRUE;
        } catch (Throwable error) {
            broken = true;
            WfHandson.LOG.warn("[wf_handson] chopping block axe left as it was", error);
            return null;
        }
    }

    private static Field field(Class<?> type, String name) throws NoSuchFieldException {
        Field field = type.getDeclaredField(name);
        field.setAccessible(true);
        return field;
    }

    record Shape(float[][] cells, float side, float grip) {}

    /** Turned an eighth so that the handle stands upright; each cell: four corners (x, y), its place on the base texture, its open sides. */
    static Shape shape(AxePicture.Picture picture) {
        int size = AxePicture.SIZE;
        boolean[] filled = new boolean[size * size];
        for (AxePicture.Cell cell : picture.cells()) filled[cell.row() * size + cell.column()] = true;
        TextureAtlasSprite base = picture.base();
        float u0 = base.getU0(), v0 = base.getV0(), du = base.getU1() - u0, dv = base.getV1() - v0;
        float unit = 16.0F / size, low = 1.0E9F, high = -1.0E9F, lean = 0.0F;
        float[][] cells = new float[picture.cells().size()][];
        int n = 0;
        for (AxePicture.Cell cell : picture.cells()) {
            int c = cell.column(), r = cell.row();
            float[] out = new float[11];
            int[] cornerX = {c, c + 1, c + 1, c}, cornerY = {r + 1, r + 1, r, r};
            for (int i = 0; i < 4; i++) {
                float x = cornerX[i] * unit - 8.0F, y = 8.0F - cornerY[i] * unit;
                out[i * 2] = (x - y) * HALF;
                out[i * 2 + 1] = (x + y) * HALF;
                low = Math.min(low, out[i * 2 + 1]);
                high = Math.max(high, out[i * 2 + 1]);
            }
            // The drawing paints every cell from the base texture; a place outside it is another texture of the same atlas.
            out[8] = (cell.u() - u0) / du;
            out[9] = (cell.v() - v0) / dv;
            int open = 0;
            if (c == 0 || !filled[r * size + c - 1]) open |= 1;
            if (c == size - 1 || !filled[r * size + c + 1]) open |= 2;
            if (r == 0 || !filled[(r - 1) * size + c]) open |= 4;
            if (r == size - 1 || !filled[(r + 1) * size + c]) open |= 8;
            out[10] = open;
            if ((out[1] + out[5]) * 0.5F > 0.0F) lean += (out[0] + out[4]) * 0.5F;
            cells[n++] = out;
        }
        float tall = high - low, hold = low + tall * 0.3F;
        for (float[] cell : cells) for (int i = 0; i < 4; i++) cell[i * 2 + 1] -= hold;
        return new Shape(cells, lean > 0.0F ? 1.0F : -1.0F, low + tall * 0.07F - hold);
    }
}

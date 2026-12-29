package wf.tweaks.pipes.client;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.block.model.BakedQuad;
import net.minecraft.client.renderer.texture.MissingTextureAtlasSprite;
import net.minecraft.client.renderer.texture.TextureAtlas;
import net.minecraft.client.renderer.texture.TextureAtlasSprite;
import net.minecraft.client.resources.model.BakedModel;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.util.RandomSource;
import net.minecraft.world.inventory.InventoryMenu;
import net.minecraft.world.level.BlockAndTintGetter;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.client.model.data.ModelData;
import net.neoforged.neoforge.client.model.data.ModelProperty;
import wf.tweaks.pipes.WfCatwalkPipes;

/**
 * CLIENT ONLY (only PipeAttachmentModelMixin, which is in the client list, names this class).
 *
 * How another pipe inside a Create Deco catwalk or support gets its own look. Deco draws the pipe in there with Create's own
 * pipe models, and those use exactly three textures: create:block/pipes (rims, connections, drains, Deco's straight piece),
 * create:block/pipes_connected (the pipe body) and create:block/glass_fluid_pipe (the window). Every pipe this is for keeps
 * Create's models and Create's picture layout and only brings its own three pictures. So the faces stay where they are and
 * each face that carries one of Create's three is handed out again on the remembered pipe's picture, same spot in it. This
 * is the same thing Create Propulsion's own pipe model does for its platinum pipe. No picture is copied or shipped: the
 * pictures are the ones those mods already put into the game's block atlas.
 */
public final class WfPipeLook {
    public static final ModelProperty<WfPipeLook> PROP = new ModelProperty<>();

    private static final ResourceLocation[] FROM = {
        ResourceLocation.fromNamespaceAndPath("create", "block/pipes"),
        ResourceLocation.fromNamespaceAndPath("create", "block/pipes_connected"),
        ResourceLocation.fromNamespaceAndPath("create", "block/glass_fluid_pipe")};
    /** pipe id -> its three pictures in Create's order; null = it has none of that kind */
    private static final Map<String, String[]> KNOWN = new HashMap<>();
    static {
        for (String m : new String[] {"andesite", "brass", "zinc"}) {
            KNOWN.put("createcasing:" + m + "_fluid_pipe", new String[] {"createcasing:block/pipes/" + m,
                "createcasing:block/pipes/" + m + "_connected", "createcasing:block/glass_fluid_pipe/" + m});
        }
        KNOWN.put("createpropulsion:platinum_pipe", new String[] {"createpropulsion:block/platinum_pipe",
            "createpropulsion:block/platinum_pipe_connected", "createpropulsion:block/glass_platinum_pipe"});
        KNOWN.put("loconautics:industrial_pipe", new String[] {"loconautics:block/industrial/pipes",
            "loconautics:block/industrial/pipes_connected", "loconautics:block/industrial/glass_fluid_pipe"});
        KNOWN.put("creativeengineering:steel_pipe", new String[] {"creativeengineering:block/steel_pipes",
            "creativeengineering:block/steel_pipes_connected", null});
    }

    private static final WfPipeLook NONE = new WfPipeLook(null, null);
    private static final Map<String, WfPipeLook> LOOKS = new ConcurrentHashMap<>();
    /** Create's pipe picture the looks above were made against; another object after a resource reload */
    private static volatile TextureAtlasSprite stamp;
    private static final int CACHE_MAX = 4096;

    private final TextureAtlasSprite[] from, to;
    private final Map<BakedQuad, BakedQuad> made = new ConcurrentHashMap<>();

    private WfPipeLook(TextureAtlasSprite[] from, TextureAtlasSprite[] to) {
        this.from = from;
        this.to = to;
    }

    /** chunk building: if another pipe is remembered at pos, put its look next to Create's own model data */
    public static void gather(ModelData.Builder builder, BlockAndTintGetter world, BlockPos pos, BlockState state) {
        try {
            if (builder == null || state == null || !WfCatwalkPipes.encased(state.getBlock())) return;
            String id = WfCatwalkPipes.idAt(world, pos);
            if (id == null) return;
            WfPipeLook look = of(id);
            if (look != null) builder.with(PROP, look);
        } catch (Throwable ignored) {
        }
    }

    private static WfPipeLook of(String id) {
        TextureAtlas atlas = Minecraft.getInstance().getModelManager().getAtlas(InventoryMenu.BLOCK_ATLAS);
        TextureAtlasSprite now = atlas.getSprite(FROM[1]);
        if (now != stamp) {
            synchronized (LOOKS) {
                if (now != stamp) {
                    LOOKS.clear();
                    stamp = now;
                }
            }
        }
        WfPipeLook look = LOOKS.get(id);
        if (look == null) {
            look = build(id, atlas);
            LOOKS.put(id, look);
        }
        return look == NONE ? null : look;
    }

    private static boolean missing(TextureAtlasSprite s) {
        return s == null || MissingTextureAtlasSprite.getLocation().equals(s.contents().name());
    }

    private static WfPipeLook build(String id, TextureAtlas atlas) {
        try {
            String[] names = KNOWN.get(id);
            if (names == null) names = guess(id);
            TextureAtlasSprite[] from = new TextureAtlasSprite[3], to = new TextureAtlasSprite[3];
            boolean any = false;
            for (int i = 0; i < 3; i++) {
                from[i] = atlas.getSprite(FROM[i]);
                if (names == null || names[i] == null || missing(from[i])) continue;
                ResourceLocation rl = ResourceLocation.tryParse(names[i]);
                TextureAtlasSprite s = rl == null ? null : atlas.getSprite(rl);
                if (missing(s) || s == from[i]) continue;   // that mod's picture is not in the game: Create's stays for this part
                to[i] = s;
                any = true;
            }
            if (!any) {
                System.out.println("[wf_tweaks] catwalk pipes: no pictures found for " + id + ", it is drawn as Create's pipe");
                return NONE;
            }
            return new WfPipeLook(from, to);
        } catch (Throwable t) {
            return NONE;
        }
    }

    /**
     * A pipe that only came in through the tag wf_tweaks:pipes_in_catwalks: read the pictures off its own models. The body
     * picture is the one its placed model uses; the rim picture is looked for under the same name without "_connected"; the
     * window picture is the one its window form's model uses.
     */
    private static String[] guess(String id) {
        Block pipe = WfCatwalkPipes.pipe(id);
        if (pipe == null) return null;
        String body = firstOwnSprite(pipe.defaultBlockState());
        if (body == null) return null;
        String rim = body.endsWith("_connected") ? body.substring(0, body.length() - "_connected".length()) : null;
        Block glass = WfCatwalkPipes.glassOf(pipe);
        String window = glass == null ? null : firstOwnSprite(glass.defaultBlockState());
        return new String[] {rim, body, window};
    }

    private static String firstOwnSprite(BlockState state) {
        try {
            BakedModel model = Minecraft.getInstance().getBlockRenderer().getBlockModel(state);
            RandomSource rand = RandomSource.create(42L);
            Direction[] sides = new Direction[7];
            System.arraycopy(Direction.values(), 0, sides, 0, 6);
            for (Direction side : sides) {
                for (BakedQuad q : model.getQuads(state, side, rand, ModelData.EMPTY, null)) {
                    ResourceLocation name = q.getSprite().contents().name();
                    if (!"create".equals(name.getNamespace()) && !"minecraft".equals(name.getNamespace())) return name.toString();
                }
            }
        } catch (Throwable ignored) {
        }
        return null;
    }

    /** the faces of one side of the block, pipe faces on the remembered pipe's pictures; the same list back if none were */
    public List<BakedQuad> apply(List<BakedQuad> quads) {
        if (quads == null || quads.isEmpty() || from == null) return quads;
        List<BakedQuad> out = null;
        for (int i = 0, n = quads.size(); i < n; i++) {
            BakedQuad q = quads.get(i);
            BakedQuad r = q == null ? null : swap(q);
            if (r != q && out == null) {
                out = new ArrayList<>(n);
                for (int k = 0; k < i; k++) out.add(quads.get(k));
            }
            if (out != null) out.add(r);
        }
        return out == null ? quads : out;
    }

    private BakedQuad swap(BakedQuad q) {
        TextureAtlasSprite s = q.getSprite();
        int which = s == from[0] ? 0 : s == from[1] ? 1 : s == from[2] ? 2 : -1;
        if (which < 0 || to[which] == null) return q;
        BakedQuad done = made.get(q);
        if (done != null) return done;
        done = retexture(q, s, to[which]);
        if (made.size() < CACHE_MAX) made.put(q, done);
        return done;
    }

    /** same face, same corners, the picture swapped: each corner keeps its place within the picture */
    private static BakedQuad retexture(BakedQuad q, TextureAtlasSprite src, TextureAtlasSprite dst) {
        int[] v = q.getVertices().clone();
        int stride = v.length / 4;
        float su = src.getU1() - src.getU0(), sv = src.getV1() - src.getV0();
        if (stride < 6 || su == 0f || sv == 0f) return q;
        float du = dst.getU1() - dst.getU0(), dv = dst.getV1() - dst.getV0();
        for (int i = 0; i < 4; i++) {
            int o = i * stride;
            float u = Float.intBitsToFloat(v[o + 4]), w = Float.intBitsToFloat(v[o + 5]);
            v[o + 4] = Float.floatToRawIntBits(dst.getU0() + (u - src.getU0()) / su * du);
            v[o + 5] = Float.floatToRawIntBits(dst.getV0() + (w - src.getV0()) / sv * dv);
        }
        return new BakedQuad(v, q.getTintIndex(), q.getDirection(), dst, q.isShade(), q.hasAmbientOcclusion());
    }
}

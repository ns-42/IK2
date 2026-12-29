package wf.tweaks.look;

import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.Set;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.client.ChunkRenderTypeSet;
import wf.tweaks.perf.WfPerf;

/**
 * Catwalks (Create Deco, and the steel / bronze ones built on it) are drawn as "cutout, with mipmaps": every pixel is either
 * there or not. Their floor is a fine mesh, and the smaller copies of the texture that the game uses further away average
 * the holes away, so from a few blocks on the whole floor turned into a closed plate, with a sharp ring around the player
 * where it flipped (user, 12-28, screenshots of a 24 x 22 floor). Drawn as translucent the same smaller copies give a mesh
 * that just gets fainter with distance. The models name their layer themselves, so this is answered where the model is
 * asked for its layers (CatwalkLayerMixin) instead of through ItemBlockRenderTypes.
 * Client only: never touch this class from common code (WfPerf holds the switch).
 */
public final class WfCatwalks {
    private static volatile Set<Block> blocks;
    private static ChunkRenderTypeSet translucent;
    private static ChunkRenderTypeSet cutout;

    private WfCatwalks() {
    }

    /** the layers to use for this block, or null to leave the model's own answer */
    public static ChunkRenderTypeSet layers(BlockState state) {
        int mode = WfPerf.catwalkMode;
        if (mode == 0 || state == null) {
            return null;
        }
        Set<Block> b = blocks;
        if (b == null) {
            b = find();
        }
        if (!b.contains(state.getBlock())) {
            return null;
        }
        return mode == 2 ? cutout : translucent;
    }

    private static synchronized Set<Block> find() {
        if (blocks != null) {
            return blocks;
        }
        Set<Block> s = Collections.newSetFromMap(new IdentityHashMap<>());
        for (Block bl : BuiltInRegistries.BLOCK) {
            ResourceLocation id = BuiltInRegistries.BLOCK.getKey(bl);
            if (id != null && id.getPath().contains("catwalk")) {
                s.add(bl);
            }
        }
        translucent = ChunkRenderTypeSet.of(RenderType.translucent());
        cutout = ChunkRenderTypeSet.of(RenderType.cutout());
        System.out.println("[wf_tweaks] catwalks: " + s.size() + " blocks drawn "
            + (WfPerf.catwalkMode == 2 ? "as cutout without mipmaps" : "as translucent") + " (no closed plate at a distance)");
        blocks = s;
        return s;
    }
}

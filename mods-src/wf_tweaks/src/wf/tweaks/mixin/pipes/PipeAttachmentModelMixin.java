package wf.tweaks.mixin.pipes;

import com.simibubi.create.content.fluids.PipeAttachmentModel;
import java.util.List;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.block.model.BakedQuad;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.BlockAndTintGetter;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.client.model.data.ModelData;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.client.WfPipeLook;

/**
 * CLIENT ONLY. Create's pipe model (the one Deco puts on its catwalks and supports with a pipe inside: it adds the rims,
 * connections and drains). Hooked from the inside so that no further model wrapper is needed: Create's wrapper only asks ONE
 * wrapper below it for its data, a second one on these blocks would go unasked.
 *  - while a chunk is built: note which pipe is inside (next to Create's own note about the rims);
 *  - when the faces are handed out: the faces that carry one of Create's three pipe textures get that pipe's textures.
 * Without a remembered pipe nothing is noted and nothing is touched.
 */
@Mixin(value = PipeAttachmentModel.class, remap = false)
public abstract class PipeAttachmentModelMixin {
    @Inject(method = "gatherModelData", at = @At("RETURN"), remap = false, require = 0)
    private void wf$which(ModelData.Builder builder, BlockAndTintGetter world, BlockPos pos, BlockState state, ModelData beData,
                          CallbackInfoReturnable<ModelData.Builder> cir) {
        ModelData.Builder b = cir.getReturnValue();
        WfPipeLook.gather(b == null ? builder : b, world, pos, state);
    }

    @Inject(method = "getQuads", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$look(BlockState state, Direction side, RandomSource rand, ModelData data, RenderType type,
                         CallbackInfoReturnable<List<BakedQuad>> cir) {
        if (data == null || !data.has(WfPipeLook.PROP)) return;
        WfPipeLook look = data.get(WfPipeLook.PROP);
        if (look == null) return;
        List<BakedQuad> in = cir.getReturnValue();
        List<BakedQuad> out = look.apply(in);
        if (out != in) cir.setReturnValue(out);
    }
}

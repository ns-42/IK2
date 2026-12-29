package wf.tweaks.mixin.look;

import net.minecraft.client.resources.model.SimpleBakedModel;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.client.ChunkRenderTypeSet;
import net.neoforged.neoforge.client.model.data.ModelData;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.look.WfCatwalks;

/** catwalk blocks answer "translucent" when a chunk is built (see WfCatwalks) */
@Mixin(SimpleBakedModel.class)
public abstract class CatwalkLayerMixin {
    @Inject(method = "getRenderTypes(Lnet/minecraft/world/level/block/state/BlockState;Lnet/minecraft/util/RandomSource;Lnet/neoforged/neoforge/client/model/data/ModelData;)Lnet/neoforged/neoforge/client/ChunkRenderTypeSet;",
        at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$catwalk(BlockState state, RandomSource rand, ModelData data, CallbackInfoReturnable<ChunkRenderTypeSet> cir) {
        ChunkRenderTypeSet s = WfCatwalks.layers(state);
        if (s != null) {
            cir.setReturnValue(s);
        }
    }
}

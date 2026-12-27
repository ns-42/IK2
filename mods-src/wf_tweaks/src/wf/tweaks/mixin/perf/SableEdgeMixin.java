package wf.tweaks.mixin.perf;

import dev.ryanhcode.sable.util.LevelAccelerator;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wf.tweaks.perf.WfHasLevel;
import wf.tweaks.perf.WfPerf;

/**
 * For every changed block Sable looks at its six neighbours to see which sides are open. A neighbour in land that is
 * not made yet counts as open here, instead of the server waiting for that land.
 */
@Pseudo
@Mixin(targets = "dev.ryanhcode.sable.physics.chunk.VoxelNeighborhoodState", remap = false)
public abstract class SableEdgeMixin {
    @Redirect(method = "getState", remap = false, require = 0,
        at = @At(value = "INVOKE", remap = false,
            target = "Ldev/ryanhcode/sable/util/LevelAccelerator;getBlockState(Lnet/minecraft/core/BlockPos;)Lnet/minecraft/world/level/block/state/BlockState;"))
    private static BlockState wf$openAtTheEdge(LevelAccelerator fast, BlockPos pos) {
        if (WfPerf.landEdge && ((Object) fast) instanceof WfHasLevel has && has.wf$level() instanceof ServerLevel level
            && level.getServer().isSameThread() && level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4) == null) {
            return Blocks.AIR.defaultBlockState();
        }
        return fast.getBlockState(pos);
    }
}

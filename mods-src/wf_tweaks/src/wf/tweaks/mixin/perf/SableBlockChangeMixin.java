package wf.tweaks.mixin.perf;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wf.tweaks.perf.WfPerf;

/** The second place in Sable that reads the six neighbours of a changed block, see SableEdgeMixin. */
@Pseudo
@Mixin(targets = "dev.ryanhcode.sable.physics.impl.rapier.RapierPhysicsPipeline", remap = false)
public abstract class SableBlockChangeMixin {
    @Redirect(method = "handleBlockChange", remap = false, require = 0,
        at = @At(value = "INVOKE", remap = false,
            target = "Lnet/minecraft/server/level/ServerLevel;getBlockState(Lnet/minecraft/core/BlockPos;)Lnet/minecraft/world/level/block/state/BlockState;"))
    private BlockState wf$openAtTheEdge(ServerLevel level, BlockPos pos) {
        if (WfPerf.landEdge && level.getServer().isSameThread()
            && level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4) == null) {
            return Blocks.AIR.defaultBlockState();
        }
        return level.getBlockState(pos);
    }
}

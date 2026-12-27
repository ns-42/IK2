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

/** Hot Bath looks for baths 16 blocks around every player; land that is not made yet has none, so don't wait for it. */
@Pseudo
@Mixin(targets = "com.crabmod.hotbath.events.IceSnowMeltHandler", remap = false)
public abstract class HotBathMeltMixin {
    @Redirect(method = "meltIceAndSnowNearHotBaths", remap = false, require = 0,
        at = @At(value = "INVOKE", target = "Lnet/minecraft/server/level/ServerLevel;getBlockState(Lnet/minecraft/core/BlockPos;)Lnet/minecraft/world/level/block/state/BlockState;"))
    private static BlockState wf$onlyLoadedLand(ServerLevel level, BlockPos pos) {
        if (WfPerf.landEdge && level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4) == null) {
            return Blocks.AIR.defaultBlockState();
        }
        return level.getBlockState(pos);
    }
}

package wf.tweaks.mixin.replant;

import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.replant.HoeArea;

@Pseudo
@Mixin(targets = "io.github.jamalam360.rightclickharvest.neoforge.RightClickHarvestPlatformImpl", remap = false)
public abstract class HarvestToldMixin {
    @Inject(method = "postBreakEvent", at = @At("HEAD"), require = 0, remap = false)
    private static void wf$begin(Level level, BlockPos pos, BlockState state, Player player, CallbackInfoReturnable<Boolean> cir) {
        HoeArea.telling(true);
    }

    @Inject(method = "postBreakEvent", at = @At("RETURN"), require = 0, remap = false)
    private static void wf$end(Level level, BlockPos pos, BlockState state, Player player, CallbackInfoReturnable<Boolean> cir) {
        HoeArea.telling(false);
    }
}

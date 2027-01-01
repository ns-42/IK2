package wf.tweaks.mixin.replant;

import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.BlockHitResult;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.replant.HoeArea;

@Pseudo
@Mixin(targets = "io.github.jamalam360.rightclickharvest.RightClickHarvest", remap = false)
public abstract class RightClickHarvestMixin {
    @Inject(method = "onBlockUse", at = @At("HEAD"), require = 0, remap = false)
    private static void wf$around(Player player, Level level, InteractionHand hand, BlockHitResult hit, boolean first, CallbackInfoReturnable<InteractionResult> cir) {
        if (first) HoeArea.around(player, level, hand, hit);
    }
}

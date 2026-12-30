package wf.handson.tables.mixin;

import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.block.entity.BlockEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.tables.SophisticatedSides;

/** Tinkers' part builder and modifier worktable show a Sophisticated chest or barrel beside them like any other chest. */
@Pseudo
@Mixin(targets = "slimeknights.tconstruct.tables.menu.TabbedContainerMenu", remap = false)
abstract class SophisticatedTablesMixin {
    @Inject(method = "isUsable", at = @At("RETURN"), cancellable = true, remap = false)
    private static void wfhandson$sophisticated(BlockEntity entity, Player player, CallbackInfoReturnable<Boolean> cir) {
        if (!cir.getReturnValue() && SophisticatedSides.usable(entity)) cir.setReturnValue(true);
    }
}

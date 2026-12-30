package wf.handson.tables.mixin;

import net.minecraft.core.BlockPos;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.tables.HandsTabs;

/** The crafting station's tab in a Tinkers' window leads to the station worked by hand. */
@Pseudo
@Mixin(targets = "slimeknights.tconstruct.tables.client.inventory.widget.TinkerTabsWidget", remap = false)
abstract class TinkerTabsMixin {
    @Inject(method = "onNewTabSelection", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$byHand(BlockPos pos, CallbackInfo ci) {
        if (HandsTabs.back(pos)) ci.cancel();
    }
}

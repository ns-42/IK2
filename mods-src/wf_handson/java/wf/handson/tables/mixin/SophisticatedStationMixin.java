package wf.handson.tables.mixin;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.tables.SophisticatedSides;

/** Before the crafting station first looks for chests beside it. */
@Pseudo
@Mixin(targets = "com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu", remap = false)
abstract class SophisticatedStationMixin {
    @Inject(method = "searchSideInventories", at = @At("HEAD"), remap = false)
    private void wfhandson$sophisticated(CallbackInfo ci) {
        SophisticatedSides.tell();
    }
}

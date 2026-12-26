package wf.handson.mixin;

import com.wdiscute.starcatcher.blocks.tacklebox.TackleBoxContainer;
import com.wdiscute.starcatcher.blocks.tacklebox.TackleBoxMenu;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.RodBox;

@Pseudo
@Mixin(value = TackleBoxMenu.class, remap = false)
abstract class BoxMenuMixin {
    @Shadow @Final private TackleBoxContainer container;

    @Inject(method = "update", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$update(CallbackInfo ci) {
        ItemStack rod = container.getItem(0);
        if (!RodBox.isRod(rod)) return;
        RodBox.store(container, rod);
        ci.cancel();
    }

    @Inject(method = "onPlaceRod", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$place(ItemStack rod, CallbackInfo ci) {
        if (!RodBox.isRod(rod)) return;
        RodBox.show(container, rod);
        ci.cancel();
    }
}

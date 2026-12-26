package wf.handson.mixin;

import com.wdiscute.starcatcher.blocks.tacklebox.TackleBoxAttachmentSlot;
import com.wdiscute.starcatcher.blocks.tacklebox.TackleBoxMenu;
import net.minecraft.world.Container;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.RodBox;

/** With a Hands-On rod in the box, its part slots take what that rod takes, one at a time as on its bench. */
@Pseudo
@Mixin(value = TackleBoxAttachmentSlot.class, remap = false)
abstract class BoxPartSlotMixin extends Slot {
    @Shadow TackleBoxMenu tackleMenu;

    private BoxPartSlotMixin(Container container, int slot, int x, int y) { super(container, slot, x, y); }

    @Inject(method = "mayPlace", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$part(ItemStack stack, CallbackInfoReturnable<Boolean> cir) {
        if (tackleMenu != null && RodBox.isRod(tackleMenu.getRod())) cir.setReturnValue(RodBox.fits(getContainerSlot(), stack));
    }

    @Override
    public int getMaxStackSize() {
        return tackleMenu != null && RodBox.isRod(tackleMenu.getRod()) ? 1 : super.getMaxStackSize();
    }
}

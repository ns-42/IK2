package wf.handson.mixin;

import com.wdiscute.starcatcher.blocks.tacklebox.TackleBoxRodSlot;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.RodBox;

@Pseudo
@Mixin(value = TackleBoxRodSlot.class, remap = false)
abstract class BoxRodSlotMixin {
    @Inject(method = "mayPlace", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$rod(ItemStack stack, CallbackInfoReturnable<Boolean> cir) {
        if (RodBox.isRod(stack)) cir.setReturnValue(true);
    }
}

package wf.handson.mixin;

import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.AxeShape;

/** Hands On Extras 1.0.5: "is the shape of this axe ready?" (its name is scrambled in the jar). */
@Mixin(targets = "com.handsonextras.client.Axe3D", remap = false)
abstract class ChopAxeMixin {
    @Inject(method = "II(Lnet/minecraft/world/item/ItemStack;)Z", at = @At("HEAD"), cancellable = true, require = 0)
    private static void wf_handson$axe(ItemStack stack, CallbackInfoReturnable<Boolean> cir) {
        Boolean ready = AxeShape.take(stack);
        if (ready != null) cir.setReturnValue(ready);
    }
}

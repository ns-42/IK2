package wf.handson.mixin;

import java.util.List;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.item.enchantment.EnchantmentInstance;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.ApothView;
import wf.handson.WfHandson;

/** Hands-On's book can write several clues for an offer (Easy Magic's); Apothic Enchanting's go the same way. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.EasyMagicReroll", remap = false)
abstract class CluesMixin {
    @Inject(method = "clues", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$clues(AbstractContainerMenu menu, int row, CallbackInfoReturnable<List<EnchantmentInstance>> cir) {
        if (!WfHandson.apoth()) return;
        List<EnchantmentInstance> ours = ApothView.clues(menu, row);
        if (ours != null) cir.setReturnValue(ours);
    }
}

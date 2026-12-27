package wf.handson.mixin;

import net.minecraft.client.resources.model.BakedModel;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.PlainModel;

/** Continuity wraps every block's model, so no other mod's furnace (Quark's deepslate and blackstone ones) looks plain to Hands-On. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.neoforge.NeoForgeOpenFurnaceModel", remap = false)
abstract class PlainFurnaceMixin {
    @Inject(method = "plain", at = @At("RETURN"), cancellable = true, remap = false)
    private static void wfhandson$plain(BakedModel model, CallbackInfoReturnable<BakedModel> cir) {
        BakedModel found = cir.getReturnValue();
        BakedModel under = PlainModel.under(found);
        if (under != found) cir.setReturnValue(under);
    }
}

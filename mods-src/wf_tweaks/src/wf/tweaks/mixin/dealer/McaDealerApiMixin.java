package wf.tweaks.mixin.dealer;

import java.lang.reflect.Field;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.dealer.McaDealers;

/** MineVegas' way to MCA: the names MCA no longer has lead to McaDealers. */
@Pseudo
@Mixin(targets = "fr.minevegas.casino.compat.McaDealerApi", remap = false)
public abstract class McaDealerApiMixin {
    @Inject(method = "type", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$type(String name, CallbackInfoReturnable<Class<?>> cir) {
        Class<?> ours = McaDealers.type(name);
        if (ours != null) cir.setReturnValue(ours);
    }

    @SuppressWarnings("unchecked")
    @Inject(method = "layer", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private void wf$layer(String name, Object parent, HumanoidModel<?> model, CallbackInfoReturnable<Object> cir) {
        cir.setReturnValue(McaDealers.layer(name, (HumanoidModel<LivingEntity>) model));
    }

    @Redirect(method = {"profile", "applyLegacyPreview"}, require = 0, remap = false,
        at = @At(value = "INVOKE", target = "Ljava/lang/Class;getField(Ljava/lang/String;)Ljava/lang/reflect/Field;", remap = false))
    private Field wf$gene(Class<?> type, String name) throws NoSuchFieldException {
        return McaDealers.gene(type, name);
    }

    @Inject(method = "setDealerHair", at = @At("HEAD"), require = 0, remap = false)
    private void wf$eyes(Object actor, String texture, CallbackInfo ci) {
        McaDealers.eyes(actor);
    }
}

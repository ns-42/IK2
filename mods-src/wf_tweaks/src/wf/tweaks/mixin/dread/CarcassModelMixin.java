package wf.tweaks.mixin.dread;

import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wf.tweaks.dread.client.WfPlainModels;

/** Carcasses and trophy heads of Ice and Fire Butchery are cut from a model no resource pack has rebuilt; see WfPlainModels. */
@Pseudo
@Mixin(targets = "com.otectus.iceandfirebutchery.client.render.CarcassModels$Handle", remap = false)
public abstract class CarcassModelMixin {
    @Redirect(method = "shape", at = @At(value = "INVOKE",
        target = "Lnet/minecraft/client/renderer/entity/LivingEntityRenderer;getModel()Lnet/minecraft/client/model/EntityModel;"),
        require = 0, remap = false)
    private EntityModel<?> wf$plain(LivingEntityRenderer<?, ?> renderer) {
        return WfPlainModels.of(renderer);
    }
}

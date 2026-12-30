package wf.tweaks.mixin.ragfix;

import java.lang.reflect.Method;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * The renderer's scale method, found by name instead of by shape (see WfRagFix.scaleMethod), and the mob's own size
 * attribute on top of it, which the game's renderer applies as well (bosses and variants made bigger or smaller).
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.GenericRigExtractor", remap = false)
public abstract class RagScaleMixin {
    @Inject(method = "scaleHook", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$scaleByName(CallbackInfoReturnable<Method> cir) {
        try {
            Method m = WfRagFix.scaleMethod();
            if (m != null) {
                cir.setReturnValue(m);
            }
        } catch (Throwable ignored) {
            // the mod's own search runs
        }
    }

    @Inject(method = "renderScale", at = @At("RETURN"), cancellable = true, require = 0, remap = false)
    private static void wf$sizeAttribute(LivingEntityRenderer<?, ?> renderer, LivingEntity entity, CallbackInfoReturnable<Float> cir) {
        try {
            Float now = cir.getReturnValue();
            float sized = WfRagFix.withSize(now == null ? 1.0F : now, entity);
            if (now == null || sized != now) {
                cir.setReturnValue(sized);
            }
        } catch (Throwable ignored) {
            // the renderer's scale alone stands
        }
    }
}

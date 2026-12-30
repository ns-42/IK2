package wf.tweaks.mixin.dread;

import java.util.Map;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.EntityRenderers;
import net.minecraft.world.entity.EntityType;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.dread.client.WfDreadClient;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * When the game has built its mob renderers (at start and at every resource reload), lets wf.tweaks.dread swap the Dread
 * thrall's renderer and copy the other humanoid Dread models for the ragdolls. Does nothing without Ice and Fire.
 */
@Mixin(EntityRenderers.class)
public abstract class DreadRenderersMixin {
    @Inject(method = "createEntityRenderers", at = @At("RETURN"), cancellable = true, require = 0)
    private static void wf$dread(EntityRendererProvider.Context context, CallbackInfoReturnable<Map<EntityType<?>, EntityRenderer<?>>> cir) {
        WfRagFix.forget();
        Map<EntityType<?>, EntityRenderer<?>> out = WfDreadClient.renderers(context, cir.getReturnValue());
        if (out != null) {
            cir.setReturnValue(out);
        }
    }
}

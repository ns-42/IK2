package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.client.GenericRigExtractor;
import com.raiiiden.ragdollified.client.compat.EmfCompat;
import java.util.Map;
import net.minecraft.client.Minecraft;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * A measured body is taken once per kind of mob, the first time one is drawn and before its model was set up for it,
 * then reused; parts a model only shows sometimes (a zebra's chest, saddle and reins, an isopod's curled-up shell,
 * adult parts on a baby) were measured in. Ragdollified already measures again at death, but only for resource-pack
 * models. This does it for the others too, with the parts this very mob shows, in the model's rest pose. Each ragdoll keeps the
 * measurement it was built with, so replacing the remembered one does not touch bodies already lying around.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.GenericRigExtractor", remap = false)
public abstract class RagRemeasureMixin {
    @Shadow(remap = false)
    @Final
    private static Map<EntityType<?>, GenericRigExtractor.Rig> CACHE;

    @Shadow(remap = false)
    private static GenericRigExtractor.Rig measure(LivingEntity entity) {
        throw new AssertionError();
    }

    @Inject(method = "refreshAtDeath", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$remeasure(LivingEntity entity, CallbackInfo ci) {
        try {
            if (!WfRagFix.remeasure() || entity == null || !CACHE.containsKey(entity.getType())) {
                return;
            }
            if (!(Minecraft.getInstance().getEntityRenderDispatcher().getRenderer(entity) instanceof LivingEntityRenderer<?, ?> living)) {
                return;
            }
            // one renderer may switch between an adult and a baby model: take the one this very mob was last drawn with
            EntityModel<?> model = WfRagFix.lastModel(entity);
            if (model == null || EmfCompat.customRoot(model) != null) {
                return; // never drawn, or a resource-pack model, which the mod measures again itself
            }
            if (!WfRagFix.pose(model, entity)) {
                return;
            }
            GenericRigExtractor.Rig fresh;
            WfRagFix.forced = model;
            WfRagFix.forcedUsed = false;
            try {
                fresh = measure(entity);
            } finally {
                WfRagFix.forced = null;
            }
            if (fresh != null && (WfRagFix.forcedUsed || living.getModel() == model)) {
                CACHE.put(entity.getType(), fresh);
            }
            ci.cancel();
        } catch (Throwable t) {
            WfRagFix.say("remeasure", "ragdolls: measuring again at death failed, the first measurement stays (" + t + ")");
        }
    }

    @Redirect(method = "measure", at = @At(value = "INVOKE",
        target = "Lnet/minecraft/client/renderer/entity/LivingEntityRenderer;getModel()Lnet/minecraft/client/model/EntityModel;"),
        require = 0, remap = false)
    private static EntityModel<?> wf$thisMobsModel(LivingEntityRenderer<?, ?> renderer) {
        EntityModel<?> forced = WfRagFix.forced;
        if (forced != null) {
            WfRagFix.forcedUsed = true;
            return forced;
        }
        return renderer.getModel();
    }
}

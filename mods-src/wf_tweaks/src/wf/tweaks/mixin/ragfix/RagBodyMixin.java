package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.GenericRig;
import com.raiiiden.ragdollified.client.GenericRigExtractor;
import com.raiiiden.ragdollified.client.SeeThroughCubes;
import com.raiiiden.ragdollified.client.compat.EmfCompat;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Predicate;
import net.minecraft.client.Minecraft;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.LivingEntity;
import org.joml.Vector3f;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.ragfix.client.WfBody;
import wf.tweaks.ragfix.client.WfRagFix;

/**
 * Bodies for mobs without a ready-made one are cut by WfBody instead of by the mod's own measuring, which took the part
 * with the biggest outline for the trunk (the giraffe's neck: neck and head were then drawn twice) and made a loose limb
 * of every turned box (a giraffe's snout, a zebra's ears). Models animated by a resource pack, models WfBody finds fewer
 * than two pieces in and anything that goes wrong are left to the mod. Models of the Citadel family (Alex's Mobs, Ice and
 * Fire), which the mod cannot read at all, are read by WfCitadel first.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.GenericRigExtractor", remap = false)
public abstract class RagBodyMixin {
    @Shadow(remap = false)
    private static float renderScale(LivingEntityRenderer<?, ?> renderer, LivingEntity entity) {
        throw new AssertionError();
    }

    @Inject(method = "measure", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$cut(LivingEntity entity, CallbackInfoReturnable<GenericRigExtractor.Rig> cir) {
        if (!WfRagFix.body() || entity == null) {
            return;
        }
        try {
            if (!(Minecraft.getInstance().getEntityRenderDispatcher().getRenderer(entity) instanceof LivingEntityRenderer<?, ?> living)) {
                return;
            }
            EntityModel<?> model = WfRagFix.forced != null ? WfRagFix.forced : living.getModel();
            if (model == null || EmfCompat.customRoot(model) != null) {
                return;
            }
            Predicate<ModelPart.Cube> seen = c -> true;
            try {
                seen = SeeThroughCubes.drawnWith(SeeThroughCubes.textureFor(entity, null));
            } catch (Throwable ignored) {
                // every box counts then
            }
            float[] size = {1.0F};
            List<WfBody.Piece> pieces = WfRagFix.citadel(model) ? WfRagFix.citadelPieces(entity, model, seen, size) : WfBody.cut(model, seen);
            if (pieces == null) {
                return;
            }
            Vector3f mid = pieces.get(0).centre;
            List<GenericRig.Part> parts = new ArrayList<>(pieces.size());
            List<ModelPart> drawn = new ArrayList<>(pieces.size());
            List<Vector3f> centres = new ArrayList<>(pieces.size());
            for (WfBody.Piece p : pieces) {
                // the model stands on its head and back to front: x and y change sign, z does not; 16 pixels to a block
                parts.add(new GenericRig.Part(p.name, p.parent,
                    (mid.x - p.centre.x) / 16.0F, (mid.y - p.centre.y) / 16.0F, (p.centre.z - mid.z) / 16.0F,
                    p.half.x / 16.0F, p.half.y / 16.0F, p.half.z / 16.0F,
                    (mid.x - p.joint.x) / 16.0F, (mid.y - p.joint.y) / 16.0F, (p.joint.z - mid.z) / 16.0F,
                    -p.turn.x, -p.turn.y, p.turn.z, p.turn.w));
                drawn.add(p.drawn);
                centres.add(p.drawnCentre);
            }
            // a living mob's model hangs 1.501 blocks above its feet
            GenericRig rig = new GenericRig(parts, 1.501F - mid.y / 16.0F, renderScale(living, entity) * size[0]);
            if (WfRagFix.forced != null) {
                WfRagFix.forcedUsed = true;
            }
            WfRagFix.say("body:" + entity.getType(), "ragdolls: " + entity.getType() + " cut into " + pieces.size() + " pieces "
                + pieces.stream().map(p -> p.name).toList());
            cir.setReturnValue(new GenericRigExtractor.Rig(rig, List.copyOf(drawn), List.copyOf(centres)));
        } catch (Throwable t) {
            WfRagFix.say("cut:" + entity.getType(), "ragdolls: could not cut " + entity.getType() + ", the mod measures it itself (" + t + ")");
        }
    }
}

package wf.tweaks.ragfix.client;

import com.iafenvoy.iceandfire.data.DragonColor;
import com.iafenvoy.iceandfire.entity.DragonBaseEntity;
import com.iafenvoy.iceandfire.entity.HydraEntity;
import com.iafenvoy.iceandfire.entity.SeaSerpentEntity;
import com.iafenvoy.iceandfire.entity.TrollEntity;
import com.iafenvoy.iceandfire.render.entity.feature.DragonArmorFeatureRenderer;
import com.iafenvoy.iceandfire.render.model.HydraBodyModel;
import com.iafenvoy.iceandfire.render.model.HydraHeadModel;
import com.raiiiden.ragdollified.client.ClientRagdollManager;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.Minecraft;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.LivingEntity;
import org.joml.Quaternionf;
import org.joml.Vector3f;

/** The part that names Ice and Fire classes (LGPL-3.0; read and called, nothing copied). */
final class WfIafRag {
    private static final ResourceLocation ANCIENT = ResourceLocation.fromNamespaceAndPath("iceandfire", "textures/entity/seaserpent/ancient_overlay.png");
    private static final EquipmentSlot[] ARMOUR = {EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET};
    /** dragons that died here and may still be harvested */
    private static final Set<Integer> DRAGONS = ConcurrentHashMap.newKeySet();

    private WfIafRag() {
    }

    /** the hydra's heads are models of their own, spread like a fan at the front of the body */
    static void complete(LivingEntity entity, EntityModel<?> model, Map<String, ModelPart> roots) throws ReflectiveOperationException {
        if (!(entity instanceof HydraEntity hydra) || !(model instanceof HydraBodyModel body)) {
            return;
        }
        ModelPart trunk = roots.get("BodyUpper");
        if (trunk != null) {
            heads(trunk, body, Math.max(1, Math.min(9, hydra.getHeadCount())), hydra.getSeveredHead());
        }
    }

    static void heads(ModelPart trunk, HydraBodyModel body, int heads, int severed) throws ReflectiveOperationException {
        PartPose front = PartPose.offsetAndRotation(body.BodyUpper.defaultPositionX, body.BodyUpper.defaultPositionY, body.BodyUpper.defaultPositionZ,
            body.BodyUpper.defaultRotationX, body.BodyUpper.defaultRotationY, body.BodyUpper.defaultRotationZ);
        Quaternionf at = new Quaternionf().rotationZYX(front.zRot, front.yRot, front.xRot);
        // the mod places the heads at the body's x and y, but not at its z
        Vector3f base = new Quaternionf(at).invert().transform(new Vector3f(0.0F, 0.0F, front.zRot - front.z));
        for (int i = 0; i < heads; i++) {
            HydraHeadModel head = new HydraHeadModel(i);
            head.Neck2.showModel = severed != i;
            float side = heads == 1 ? 0.0F : 2.0F * i / (heads - 1) - 1.0F; // -1 the rightmost, 1 the leftmost
            float spread = heads == 1 ? 0.0F : Math.min(0.7F, 0.1F + heads * 0.075F);
            float turn = heads == 1 ? 0.0F : heads < 4 ? 10.0F : 5.0F + heads * 5.0F;
            for (ModelPart neck : WfCitadel.roots(head).values()) {
                ModelPart holder = new ModelPart(List.of(), Map.of("neck " + (char) ('a' + i), neck));
                PartPose pose = PartPose.offsetAndRotation(base.x + side * spread * 8.0F, base.y, base.z, 0.0F, (float) Math.toRadians(-side * turn), 0.0F);
                holder.setInitialPose(pose);
                holder.loadPose(pose);
                WfBody.kids(trunk).put("place " + (char) ('a' + i), holder);
            }
        }
    }

    /** the pictures its renderer lays over the body */
    static List<RenderType> over(LivingEntity entity) {
        List<RenderType> over = new ArrayList<>();
        if (entity instanceof TrollEntity troll && troll.getWeaponType() != null) {
            over.add(RenderType.entityCutout(troll.getWeaponType().getTexture()));
        } else if (entity instanceof DragonBaseEntity dragon) {
            if (dragon.isMale()) {
                ResourceLocation markings = DragonColor.getById(dragon.getVariant()).getTextureProvider().getMaleOverlay();
                if (markings != null) {
                    over.add(RenderType.entityTranslucent(markings));
                }
            }
            for (EquipmentSlot slot : ARMOUR) {
                ResourceLocation armour = DragonArmorFeatureRenderer.getArmorTexture(dragon.getItemBySlot(slot), slot);
                if (armour != null) {
                    over.add(RenderType.entityCutoutNoCull(armour));
                }
            }
        } else if (entity instanceof SeaSerpentEntity serpent && serpent.isAncient()) {
            over.add(RenderType.entityNoOutline(ANCIENT));
        }
        return over;
    }

    static boolean keepsItsBody(Entity entity) {
        return entity instanceof DragonBaseEntity dragon && dragon.isModelDead();
    }

    static void watch(LivingEntity entity) {
        if (entity instanceof DragonBaseEntity) {
            DRAGONS.add(entity.getId());
        }
    }

    /** as soon as somebody starts to harvest a dragon, the ragdoll makes room for the body that is being harvested */
    static void tick() {
        if (DRAGONS.isEmpty()) {
            return;
        }
        for (Iterator<Integer> it = DRAGONS.iterator(); it.hasNext();) {
            int id = it.next();
            Entity entity = Minecraft.getInstance().level == null ? null : Minecraft.getInstance().level.getEntity(id);
            if (!(entity instanceof DragonBaseEntity dragon) || dragon.isRemoved()) {
                it.remove();
                continue;
            }
            int stage = dragon.getDeathStage();
            if (stage > 0 && stage < dragon.getAgeInDays() / 5) {
                it.remove();
                if (ClientRagdollManager.hasRagdollFor(id)) {
                    ClientRagdollManager.remove(id);
                }
            }
        }
    }
}

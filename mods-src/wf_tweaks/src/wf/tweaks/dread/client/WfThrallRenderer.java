package wf.tweaks.dread.client;

import com.iafenvoy.iceandfire.entity.DreadThrallEntity;
import com.iafenvoy.iceandfire.entity.util.IHasArmorVariant;
import com.iafenvoy.uranus.animation.IAnimatedEntity;
import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.SkeletonModel;
import net.minecraft.client.model.geom.ModelLayerLocation;
import net.minecraft.client.model.geom.ModelLayers;
import net.minecraft.client.renderer.ItemInHandRenderer;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.ItemRenderer;
import net.minecraft.client.renderer.entity.MobRenderer;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.entity.layers.ItemInHandLayer;
import net.minecraft.client.renderer.entity.layers.RenderLayer;
import net.minecraft.client.renderer.texture.OverlayTexture;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.item.ArmorItem;
import net.minecraft.world.item.ItemStack;

/**
 * Draws Ice and Fire's Dread thrall on the vanilla skeleton model. The thrall's own model has the skeleton's boxes and
 * 64x32 layout, so its picture fits unchanged; being the vanilla skeleton layer, whatever a resource pack does to
 * skeletons (Fresh Animations) now moves the thrall too. Kept from the mod's renderer: the picture, the glowing eyes,
 * the size (0.95), the weapon in hand, the thrall's own armour pictures over any armour it wears (inner model for
 * leggings, outer for the rest, as the mod does), and the rise out of the ground when it spawns (the body comes up
 * over 30 ticks and the weapon shows at the end). Not kept: the raised, waving arms during that rise and the mod's
 * slight body sway while walking: the arms now belong to the skeleton animation.
 */
public final class WfThrallRenderer extends MobRenderer<Mob, HumanoidModel<Mob>> {
    private static final ResourceLocation TEXTURE = ResourceLocation.fromNamespaceAndPath("iceandfire", "textures/entity/dread/dread_thrall.png");
    private static final ResourceLocation EYES = ResourceLocation.fromNamespaceAndPath("iceandfire", "textures/entity/dread/dread_thrall_eyes.png");
    private static final ResourceLocation LEGS = ResourceLocation.fromNamespaceAndPath("iceandfire", "textures/entity/dread/thrall_legs.png");
    private static final ResourceLocation[] CHEST = new ResourceLocation[8];

    static {
        for (int i = 0; i < CHEST.length; i++) {
            CHEST[i] = ResourceLocation.fromNamespaceAndPath("iceandfire", "textures/entity/dread/thrall_chest_" + (i + 1) + ".png");
        }
    }

    /** set for the mob being drawn, as the mod's renderer does */
    boolean itemHidden;

    public WfThrallRenderer(EntityRendererProvider.Context context) {
        super(context, skeleton(context, ModelLayers.SKELETON), 0.6F);
        this.addLayer(new Eyes(this));
        this.addLayer(new Held(this, context.getItemInHandRenderer()));
        this.addLayer(new Armour(this, skeleton(context, ModelLayers.SKELETON_INNER_ARMOR), skeleton(context, ModelLayers.SKELETON_OUTER_ARMOR)));
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    private static HumanoidModel<Mob> skeleton(EntityRendererProvider.Context context, ModelLayerLocation layer) {
        // SkeletonModel only ever treats its mob as a Mob (its ranged-attack bound is not used), so any Mob may wear it
        return (HumanoidModel<Mob>) (HumanoidModel) new SkeletonModel(context.bakeLayer(layer));
    }

    @Override
    public ResourceLocation getTextureLocation(Mob entity) {
        return TEXTURE;
    }

    @Override
    protected void scale(Mob entity, PoseStack pose, float partialTick) {
        pose.scale(0.95F, 0.95F, 0.95F);
        boolean hidden = false;
        try {
            if (entity instanceof IAnimatedEntity animated && animated.getAnimation() == DreadThrallEntity.ANIMATION_SPAWN) {
                int tick = animated.getAnimationTick();
                hidden = tick <= DreadThrallEntity.ANIMATION_SPAWN.getDuration() - 10;
                float t = (tick + partialTick) / 30.0F;
                if (t < 1.0F) {
                    // the mod's model starts 35 pixels down and comes up in 30 ticks; here the whole body does
                    pose.translate(0.0F, 35.0F / 16.0F * (1.0F - Math.max(0.0F, t)), 0.0F);
                }
            }
        } catch (Throwable t) {
            hidden = false;
        }
        this.itemHidden = hidden;
    }

    private static final class Eyes extends RenderLayer<Mob, HumanoidModel<Mob>> {
        Eyes(RenderLayerParent<Mob, HumanoidModel<Mob>> parent) {
            super(parent);
        }

        @Override
        public void render(PoseStack pose, MultiBufferSource buffers, int light, Mob entity, float limbSwing, float limbSwingAmount,
                           float partialTick, float ageInTicks, float netHeadYaw, float headPitch) {
            VertexConsumer vc = buffers.getBuffer(RenderType.eyes(EYES));
            this.getParentModel().renderToBuffer(pose, vc, 15728640, OverlayTexture.NO_OVERLAY, -1);
        }
    }

    private static final class Held extends ItemInHandLayer<Mob, HumanoidModel<Mob>> {
        private final WfThrallRenderer owner;

        Held(WfThrallRenderer owner, ItemInHandRenderer items) {
            super(owner, items);
            this.owner = owner;
        }

        @Override
        public void render(PoseStack pose, MultiBufferSource buffers, int light, Mob entity, float limbSwing, float limbSwingAmount,
                           float partialTick, float ageInTicks, float netHeadYaw, float headPitch) {
            if (!this.owner.itemHidden) {
                super.render(pose, buffers, light, entity, limbSwing, limbSwingAmount, partialTick, ageInTicks, netHeadYaw, headPitch);
            }
        }
    }

    private static final class Armour extends RenderLayer<Mob, HumanoidModel<Mob>> {
        private static final EquipmentSlot[] SLOTS = {EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET, EquipmentSlot.HEAD};
        private final HumanoidModel<Mob> inner;
        private final HumanoidModel<Mob> outer;

        Armour(RenderLayerParent<Mob, HumanoidModel<Mob>> parent, HumanoidModel<Mob> inner, HumanoidModel<Mob> outer) {
            super(parent);
            this.inner = inner;
            this.outer = outer;
        }

        @Override
        public void render(PoseStack pose, MultiBufferSource buffers, int light, Mob entity, float limbSwing, float limbSwingAmount,
                           float partialTick, float ageInTicks, float netHeadYaw, float headPitch) {
            int variant = 0;
            if (entity instanceof IHasArmorVariant has) {
                variant = Math.floorMod(has.getBodyArmorVariant(), CHEST.length);
            }
            for (EquipmentSlot slot : SLOTS) {
                ItemStack stack = entity.getItemBySlot(slot);
                if (!(stack.getItem() instanceof ArmorItem armour) || armour.getEquipmentSlot() != slot) {
                    continue;
                }
                HumanoidModel<Mob> model = slot == EquipmentSlot.LEGS ? this.inner : this.outer;
                this.getParentModel().copyPropertiesTo(model);
                model.setAllVisible(false);
                switch (slot) {
                    case HEAD -> {
                        model.head.visible = true;
                        model.hat.visible = true;
                    }
                    case CHEST -> {
                        model.body.visible = true;
                        model.rightArm.visible = true;
                        model.leftArm.visible = true;
                    }
                    case LEGS -> {
                        model.body.visible = true;
                        model.rightLeg.visible = true;
                        model.leftLeg.visible = true;
                    }
                    default -> {
                        model.rightLeg.visible = true;
                        model.leftLeg.visible = true;
                    }
                }
                ResourceLocation picture = slot == EquipmentSlot.LEGS ? LEGS : CHEST[variant];
                VertexConsumer vc = ItemRenderer.getArmorFoilBuffer(buffers, RenderType.armorCutoutNoCull(picture), stack.hasFoil());
                model.renderToBuffer(pose, vc, light, OverlayTexture.NO_OVERLAY, -1);
            }
        }
    }
}

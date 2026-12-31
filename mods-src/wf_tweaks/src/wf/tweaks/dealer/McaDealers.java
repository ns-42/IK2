package wf.tweaks.dealer;

import com.mojang.blaze3d.vertex.PoseStack;
import java.lang.reflect.Field;
import java.util.List;
import java.util.SplittableRandom;
import net.conczin.mca.client.model.MCAModelGeometry;
import net.conczin.mca.client.model.VillagerOverlayModel;
import net.conczin.mca.client.render.DynamicSkinCache;
import net.conczin.mca.client.render.layer.FaceLayer;
import net.conczin.mca.client.render.layer.HairLayer;
import net.conczin.mca.client.render.layer.VillagerLayer;
import net.conczin.mca.client.resources.ClientAppearanceCatalog;
import net.conczin.mca.client.resources.VillagerAppearance;
import net.conczin.mca.entity.VillagerLike;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.PlayerModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.client.model.geom.builders.CubeDeformation;
import net.minecraft.client.model.geom.builders.CubeListBuilder;
import net.minecraft.client.model.geom.builders.LayerDefinition;
import net.minecraft.client.model.geom.builders.MeshDefinition;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.texture.OverlayTexture;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.LivingEntity;

/**
 * 12-31 (user: "the casino dealers arent mca anymore"): MineVegas dresses its table dealers as MCA villagers by looking up
 * MCA's models and layers by name; MCA 7.8 has no VillagerEntityModelMCA and no SkinLayer any more and builds the other
 * layers differently, so MineVegas went back to its plain dealer. Here is what it looks for, on top of MCA as it is now:
 * the dealer's own model (arms that bend at the elbow) is painted with MCA's skin and MineVegas' suit, the eyes and the
 * hair are drawn by MCA's own layers in the dealer's pose.
 */
public final class McaDealers {
    private McaDealers() {
    }

    /** the class MineVegas gets for a name of MCA's, null = look it up as before */
    public static Class<?> type(String name) {
        return switch (name) {
            case "client.model.VillagerEntityModelMCA" -> Meshes.class;
            case "client.render.layer.VillagerLayer" -> Layer.class;
            default -> null;
        };
    }

    /** the head, body and limbs a dealer's model starts from (MineVegas puts its own arms on) */
    public static final class Meshes {
        private Meshes() {
        }

        public static MeshDefinition bodyData(CubeDeformation dilation) {
            MeshDefinition mesh = PlayerModel.createMesh(dilation, false);
            mesh.getRoot().addOrReplaceChild("breasts", chest(dilation, 21), PartPose.ZERO);
            mesh.getRoot().addOrReplaceChild("breastplate", chest(dilation.extend(0.1F), 37), PartPose.ZERO);
            return mesh;
        }

        public static MeshDefinition hairData(CubeDeformation dilation) {
            return bodyData(dilation);
        }

        private static CubeListBuilder chest(CubeDeformation dilation, int v) {
            return CubeListBuilder.create().texOffs(18, v).addBox(-3.25F, -1.25F, -1.5F, 6.0F, 3.0F, 3.0F, dilation);
        }
    }

    /** what MineVegas calls to have one layer of a dealer drawn; its models are in the dealer's pose by then */
    public abstract static class Layer {
        public abstract void render(PoseStack pose, MultiBufferSource buffers, int light, LivingEntity actor,
            float limbAngle, float limbDistance, float partialTick, float age, float headYaw, float headPitch);
    }

    /** @param name MCA's old name of the layer */
    public static Object layer(String name, HumanoidModel<LivingEntity> model) {
        return switch (name) {
            case "SkinLayer" -> new Painted(model, true);
            case "ClothingLayer" -> new Painted(model, false);
            case "FaceLayer" -> new Borrowed(model, 0.01F, false);
            case "HairLayer" -> new Borrowed(model, 0.125F, true);
            default -> throw new IllegalArgumentException("unknown layer " + name);
        };
    }

    /** the dealer's own model with a texture of MCA's or MineVegas' */
    private static final class Painted extends Layer {
        private final HumanoidModel<LivingEntity> model;
        private final boolean skin;

        Painted(HumanoidModel<LivingEntity> model, boolean skin) {
            this.model = model;
            this.skin = skin;
        }

        @Override
        public void render(PoseStack pose, MultiBufferSource buffers, int light, LivingEntity actor,
            float limbAngle, float limbDistance, float partialTick, float age, float headYaw, float headPitch) {
            VillagerLike<?> look = (VillagerLike<?>) actor;
            ResourceLocation texture = skin ? DynamicSkinCache.getSkinTexture(look, false) : DynamicSkinCache.getClothingTexture(look, "normal", false);
            if (!VillagerLayer.canUse(texture)) return;
            int color = skin ? VillagerAppearance.skinColor(look) | 0xFF000000 : -1;
            model.renderToBuffer(pose, buffers.getBuffer(RenderType.entityCutoutNoCull(texture)), light, OverlayTexture.NO_OVERLAY, color);
        }
    }

    /** MCA's eyes or hair, on a stand-in body that takes the dealer's pose */
    private static final class Borrowed extends Layer implements RenderLayerParent<LivingEntity, PlayerModel<LivingEntity>> {
        private final HumanoidModel<LivingEntity> model;
        private final PlayerModel<LivingEntity> body = new PlayerModel<>(bake(PlayerModel.createMesh(CubeDeformation.NONE, false)), false);
        private final VillagerLayer<LivingEntity> layer;

        Borrowed(HumanoidModel<LivingEntity> model, float dilation, boolean hair) {
            this.model = model;
            VillagerOverlayModel<LivingEntity> over = new VillagerOverlayModel<>(bake(MCAModelGeometry.overlayData(new CubeDeformation(dilation), false)), false);
            this.layer = hair ? new HairLayer<>(this, over) : new FaceLayer<>(this, over.hideWears());
        }

        private static ModelPart bake(MeshDefinition mesh) {
            return LayerDefinition.create(mesh, 64, 64).bakeRoot();
        }

        @Override
        public PlayerModel<LivingEntity> getModel() {
            return body;
        }

        @Override
        public ResourceLocation getTextureLocation(LivingEntity actor) {
            return DynamicSkinCache.getSkinTexture((VillagerLike<?>) actor, false);
        }

        @Override
        public void render(PoseStack pose, MultiBufferSource buffers, int light, LivingEntity actor,
            float limbAngle, float limbDistance, float partialTick, float age, float headYaw, float headPitch) {
            body.young = false;
            body.setAllVisible(true);
            body.head.copyFrom(model.head);
            body.hat.copyFrom(model.hat);
            body.body.copyFrom(model.body);
            layer.render(pose, buffers, light, actor, limbAngle, limbDistance, partialTick, age, headYaw, headPitch);
        }
    }

    /** MCA's genes by name; the face gene has gone, its number goes to the colour of the eyes */
    public static Field gene(Class<?> type, String name) throws NoSuchFieldException {
        try {
            return type.getField(name);
        } catch (NoSuchFieldException e) {
            if (!"FACE".equals(name)) throw e;
            return type.getField("EYE_COLOR");
        }
    }

    /** one of MCA's eye shapes for each dealer, always the same one (the id comes from the table's place) */
    public static void eyes(Object actor) {
        if (!(actor instanceof VillagerLike<?> look) || !(actor instanceof LivingEntity entity)) return;
        List<ResourceLocation> shapes = ClientAppearanceCatalog.eyeIdsForQuickSelector(look.getGenetics().getGender(), true);
        if (!shapes.isEmpty()) look.setEyeTexture(shapes.get(new SplittableRandom(entity.getId()).nextInt(shapes.size())));
    }
}

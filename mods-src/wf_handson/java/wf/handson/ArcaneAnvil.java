package wf.handson;

import com.mojang.math.Axis;
import com.pockyl.diegesis.api.Diegesis;
import com.pockyl.diegesis.api.client.DiegesisClient;
import com.pockyl.diegesis.api.client.DiegesisParticles;
import com.pockyl.diegesis.api.client.MenuAccess;
import com.pockyl.diegesis.api.client.StationBehavior;
import com.pockyl.diegesis.api.client.StationView;
import com.pockyl.diegesis.api.event.SceneEvent;
import com.pockyl.diegesis.api.state.StationSchema;
import com.pockyl.diegesis.api.station.MenuBinding;
import com.pockyl.diegesis.api.station.StationType;
import com.pockyl.handson_vanilla.client.VanillaConfig;
import java.util.List;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.Font;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.client.renderer.LightTexture;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.texture.OverlayTexture;
import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.util.Mth;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ClickType;
import net.minecraft.world.item.ItemDisplayContext;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.Block;
import org.joml.Matrix4f;
import org.joml.Vector3f;

/**
 * Iron's Spells' arcane anvil worked by hand like Hands-On's anvil: the item and the scroll, ink or orb lie on its face, what comes of
 * them hovers over it, and a click on that brings the hammer down and takes it. The scene follows Hands-On Vanilla's anvil (Pocky, MIT).
 */
public final class ArcaneAnvil implements StationBehavior {
    private static final ResourceLocation ID = ResourceLocation.fromNamespaceAndPath("wf_handson", "arcane_anvil");
    private static final ResourceLocation BLOCK = ResourceLocation.fromNamespaceAndPath("irons_spellbooks", "arcane_anvil");
    private static final ResourceLocation MENU = ResourceLocation.fromNamespaceAndPath("irons_spellbooks", "arcane_anvil_menu");
    /** One round of the hammer in seconds: three times down, on it and up again as the anvil's sound has them, then away. */
    private static final float[] STEPS = {0.22F, 0.29F, 0.38F, 0.556F, 0.626F, 0.716F, 0.897F, 0.967F, 1.06F, 1.26F};
    private static final Vector3f FROM = new Vector3f(-14.0F, 12.0F, -6.0F);
    private static final int VIOLET = -4891137;
    private static final float SIZE = 4.2F;

    private float clock;
    private float round = -1.0F;
    private int step;
    private boolean all;
    private int queued;
    private float seenAt;
    private float hover;
    private float forgedAt = -10.0F;
    private ItemStack seen = ItemStack.EMPTY;
    private ItemStack forged = ItemStack.EMPTY;

    public static void add() {
        Diegesis.station(ID)
                .blocks(() -> BuiltInRegistries.BLOCK.getOptional(BLOCK).map(List::<Block>of).orElse(List.of()))
                .orientation(StationType.Orientation.PLAYER)
                .reach(4.5)
                .schema(StationSchema.builder().slots("inputs", 2).build())
                .menu(MenuBinding.named(MENU).slots("inputs", 0, 2).build())
                .openWhen((player, pos, state) -> VanillaConfig.anvil() && !player.isShiftKeyDown())
                .register();
        DiegesisClient.registerBehavior(ID, view -> new ArcaneAnvil());
        WfHandson.LOG.info("[wf_handson] {} is worked by hand", BLOCK);
    }

    private static AbstractContainerMenu menu(StationView view) {
        MenuAccess menu = view.menu();
        return menu == null || menu.handle() == null || menu.handle().slots.size() < 3 ? null : menu.handle();
    }

    private static ItemStack made(StationView view) {
        AbstractContainerMenu menu = menu(view);
        return menu == null ? ItemStack.EMPTY : menu.getSlot(2).getItem();
    }

    @Override
    public void onSceneReady(StationView view) {
        view.setInventoryFilter(ArcaneItems::useful);
        view.node("result").ifPresent(node -> node.setPainter((poseStack, buffers, light) -> paintResult(view, poseStack, buffers, light)));
        view.node("forged").ifPresent(node -> node.setPainter((poseStack, buffers, light) -> {
            float age = (clock - forgedAt) / 0.3F;
            if (forged.isEmpty() || age < 0.0F || age >= 1.0F) return;
            float t = out(age);
            item(view, forged, 4.4F * (1.15F - 0.15F * t), 3.0F * t, 0.0F, poseStack, buffers, light);
        }));
    }

    private void paintResult(StationView view, PoseStack poseStack, MultiBufferSource buffers, int light) {
        AbstractContainerMenu menu = menu(view);
        if (menu == null || round >= 0.0F) return;
        ItemStack made = menu.getSlot(2).getItem();
        if (made.isEmpty()) {
            // Both lie there and nothing comes of it: the window's crossed arrow.
            if (menu.getSlot(0).hasItem() && menu.getSlot(1).hasItem()) cross(poseStack, buffers);
            return;
        }
        float size = SIZE * out((clock - seenAt) / 0.12F) * (1.0F + 0.1F * hover);
        item(view, made, size, 0.5F * (1.0F + Mth.sin(clock * 2.2F)), 18.0F * Mth.sin(clock * 1.3F), poseStack, buffers,
                hover > 0.5F ? LightTexture.FULL_BRIGHT : light);
    }

    private static void item(StationView view, ItemStack stack, float size, float up, float turn, PoseStack poseStack, MultiBufferSource buffers, int light) {
        Minecraft minecraft = Minecraft.getInstance();
        boolean block = minecraft.getItemRenderer().getModel(stack, view.level(), null, 0).isGui3d();
        poseStack.pushPose();
        poseStack.translate(0.0F, up + size * (block ? 0.25F : 0.5F), 0.0F);
        poseStack.mulPose(Axis.YP.rotationDegrees(180.0F + turn));
        poseStack.scale(size, size, size);
        minecraft.getItemRenderer().renderStatic(stack, ItemDisplayContext.FIXED, light, OverlayTexture.NO_OVERLAY, poseStack,
                DiegesisClient.items(buffers), view.level(), 0);
        poseStack.popPose();
    }

    private static void cross(PoseStack poseStack, MultiBufferSource buffers) {
        Matrix4f pose = poseStack.last().pose();
        float unit = 0.16F * new Vector3f(pose.m00(), pose.m01(), pose.m02()).length();
        Matrix4f matrix = new Matrix4f().translation(pose.getTranslation(new Vector3f()))
                .rotate(Minecraft.getInstance().gameRenderer.getMainCamera().rotation()).scale(unit, -unit, unit);
        Font font = Minecraft.getInstance().font;
        font.drawInBatch("\u2716", -font.width("\u2716") / 2.0F, -14.0F, 0xFFFF6060, false, matrix, buffers, Font.DisplayMode.NORMAL, 0, LightTexture.FULL_BRIGHT);
    }

    @Override
    public void onOpen(StationView view) {
        forget(view);
    }

    @Override
    public void onClose(StationView view) {
        forget(view);
    }

    private void forget(StationView view) {
        round = -1.0F;
        queued = 0;
        forged = ItemStack.EMPTY;
        seen = ItemStack.EMPTY;
        view.node("hammer").ifPresent(node -> node.setVisible(false));
        view.node("forged").ifPresent(node -> node.setVisible(false));
    }

    @Override
    public void frame(StationView view, float dt) {
        clock += dt;
        ItemStack made = made(view);
        if (!ItemStack.matches(made, seen)) {
            if (seen.isEmpty() || made.isEmpty() || !ItemStack.isSameItem(made, seen)) seenAt = clock;
            seen = made.copy();
        }
        boolean free = round < 0.0F;
        view.node("result").ifPresent(node -> {
            node.setTooltipItem(free ? made : ItemStack.EMPTY);
            hover = Mth.lerp(Math.min(1.0F, dt * 14.0F), hover, free && !made.isEmpty() && node.isHovered() ? 1.0F : 0.0F);
        });
        view.node("forged").ifPresent(node -> node.setVisible(!forged.isEmpty() && clock >= forgedAt && clock - forgedAt < 0.3F));
        if (free) return;
        round += dt;
        while (round >= 0.0F && step < STEPS.length && round >= STEPS[step]) act(view, step++);
    }

    private void act(StationView view, int now) {
        switch (now) {
            case 0, 3, 6 -> pose(view, new Vector3f(), 0.0F, 0.07F, false);
            case 1 -> {
                take(view);
                blow(view, false);
            }
            case 4 -> blow(view, false);
            case 7 -> blow(view, true);
            case 2, 5 -> pose(view, new Vector3f(0.0F, 1.5F, 0.0F), 60.0F, 0.14F, false);
            case 8 -> {
                if (queued > 0 && canTake(view, false)) {
                    queued--;
                    pose(view, new Vector3f(0.0F, 1.5F, 0.0F), 60.0F, 0.14F, false);
                    round = 0.06F;
                    step = 0;
                } else {
                    queued = 0;
                    pose(view, FROM, 80.0F, 0.2F, true);
                }
            }
            default -> {
                view.node("hammer").ifPresent(node -> node.setVisible(false));
                round = -1.0F;
            }
        }
    }

    private void strike(StationView view, boolean shift) {
        if (round >= 0.0F) {
            if (!shift && !all) queued = Math.min(8, queued + 1);
            return;
        }
        if (!canTake(view, shift)) {
            AbstractContainerMenu menu = menu(view);
            if (menu != null && menu.getSlot(0).hasItem()) {
                view.node("result").ifPresent(node -> node.shake(0.35F, 0.2F));
                view.playSound(SoundEvents.ANVIL_LAND, "result", 0.08F, 1.9F);
            }
            return;
        }
        all = shift;
        forged = ItemStack.EMPTY;
        view.node("hammer").ifPresent(node -> {
            node.moveTo(FROM.x, FROM.y, FROM.z, 0.0F);
            node.rotateTo(0.0F, 0.0F, 80.0F, 0.0F);
            node.setVisible(true);
        });
        pose(view, new Vector3f(0.0F, 1.5F, 0.0F), 60.0F, 0.22F, true);
        round = 0.0F;
        step = 0;
    }

    private static boolean canTake(StationView view, boolean all) {
        AbstractContainerMenu menu = menu(view);
        LocalPlayer player = Minecraft.getInstance().player;
        if (menu == null || player == null || !menu.getSlot(2).hasItem() || !menu.getSlot(2).mayPickup(player)) return false;
        ItemStack made = menu.getSlot(2).getItem();
        if (all) return player.getInventory().getFreeSlot() >= 0 || player.getInventory().getSlotWithRemainingSpace(made) >= 0;
        ItemStack held = menu.getCarried();
        return held.isEmpty() || ItemStack.isSameItemSameComponents(held, made) && held.getCount() + made.getCount() <= held.getMaxStackSize();
    }

    private void take(StationView view) {
        forged = ItemStack.EMPTY;
        if (!canTake(view, all)) return;
        ItemStack made = made(view).copy();
        view.menu().click(2, 0, all ? ClickType.QUICK_MOVE : ClickType.PICKUP);
        forged = made;
        forgedAt = Float.POSITIVE_INFINITY;
    }

    private void blow(StationView view, boolean last) {
        Vector3f at = view.node("left").map(node -> new Vector3f(node.definition().transform().pos())).orElse(new Vector3f(8.0F, 16.0F, 8.0F)).add(0.0F, 0.6F, 0.0F);
        view.spawnParticles(DiegesisParticles.SPARK, at, new Vector3f(0.0F, 14.0F, 0.0F), 10.0F, last ? 18 : 12, VIOLET);
        if (last) {
            forgedAt = clock;
            view.spawnParticles(DiegesisParticles.GLINT, new Vector3f(at).add(0.0F, 2.0F, 0.0F), new Vector3f(0.0F, 4.0F, 0.0F), 3.0F, 8, VIOLET);
        }
        view.node("left").ifPresent(node -> node.shake(0.35F, 0.12F));
        view.node("hammer").ifPresent(node -> node.rotateTo(0.0F, 0.0F, 10.0F, 0.04F));
    }

    private static void pose(StationView view, Vector3f to, float turn, float seconds, boolean hop) {
        view.node("hammer").ifPresent(node -> {
            if (hop) node.hopTo(to.x, to.y, to.z, 3.0F, seconds);
            else node.moveTo(to.x, to.y, to.z, seconds);
            node.rotateTo(0.0F, 0.0F, turn, seconds);
        });
    }

    @Override
    public void onEvent(StationView view, SceneEvent event) {
        if (event instanceof SceneEvent.Click click && "result".equals(click.node())) strike(view, Screen.hasShiftDown());
    }

    @Override
    public boolean onItemClick(StationView view, String node, ItemStack stack, int button, boolean shift) {
        if (!"result".equals(node)) return false;
        strike(view, shift);
        return true;
    }

    private static float out(float t) {
        float c = 1.0F - Mth.clamp(t, 0.0F, 1.0F);
        return 1.0F - c * c * c;
    }
}

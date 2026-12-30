package wf.handson.tables;

import com.pockyl.diegesis.impl.client.ClientStation;
import com.pockyl.diegesis.impl.client.DiegesisClientRuntime;
import com.pockyl.diegesis.impl.client.focus.FocusController;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;
import slimeknights.tconstruct.common.network.TinkerNetwork;
import slimeknights.tconstruct.tables.network.StationTabPacket;
import wf.handson.WfHandson;

/**
 * 12-30 (user: "the tab should probably be somewhere in the hands-on thing"): the tables that touch the crafting station
 * as a row of buttons at the top of the hands-on view, and the way back from a Tinkers' window into the hands-on view.
 */
public final class HandsTabs {
    private static final ResourceLocation PLAIN = ResourceLocation.withDefaultNamespace("widget/button");
    private static final ResourceLocation OVER = ResourceLocation.withDefaultNamespace("widget/button_highlighted");
    private static final ResourceLocation HERE = ResourceLocation.withDefaultNamespace("widget/button_disabled");
    private static final int SIZE = 24;
    private static final int STEP = SIZE + 2;
    private static final int TOP = 4;

    private record Tab(BlockPos pos, ItemStack icon, Component name, boolean here) {
    }

    private static List<Tab> tabs = List.of();
    private static BlockPos tabsOf;
    private static long tabsAt;

    private HandsTabs() {
    }

    /** none, unless he works by hand at a crafting station with another table beside it */
    private static List<Tab> shown() {
        Minecraft minecraft = Minecraft.getInstance();
        FocusController focus = FocusController.get();
        ClientStation station = focus.station();
        if (minecraft.level == null || station == null || !focus.holdsScreen() || focus.hidesInterface() || station.isHeld() || station.isEntity()) {
            return List.of();
        }
        BlockPos at = station.pos();
        long now = minecraft.level.getGameTime();
        if (!at.equals(tabsOf) || now - tabsAt >= 10 || now < tabsAt) {
            tabsOf = at.immutable();
            tabsAt = now;
            tabs = look(minecraft, tabsOf);
        }
        return tabs;
    }

    private static List<Tab> look(Minecraft minecraft, BlockPos at) {
        if (!WfHandson.station(minecraft.level.getBlockState(at)) || !Tables.table(minecraft.level, at)) return List.of();
        List<BlockPos> joined = Tables.joined(minecraft.level, at);
        if (joined.size() < 2) return List.of();
        List<Tab> found = new ArrayList<>();
        for (BlockPos pos : joined) {
            BlockState state = minecraft.level.getBlockState(pos);
            Component name = minecraft.level.getBlockEntity(pos) instanceof MenuProvider table ? table.getDisplayName() : state.getBlock().getName();
            found.add(new Tab(pos, state.getBlock().getCloneItemStack(minecraft.level, pos, state), name, pos.equals(at)));
        }
        return found;
    }

    private static int left(int count) {
        return (Minecraft.getInstance().getWindow().getGuiScaledWidth() - (count * STEP - 2)) / 2;
    }

    private static Tab at(double x, double y) {
        List<Tab> row = shown();
        if (row.isEmpty() || y < TOP || y >= TOP + SIZE) return null;
        double from = x - left(row.size());
        int i = (int) Math.floor(from / STEP);
        return i >= 0 && i < row.size() && from - i * STEP < SIZE ? row.get(i) : null;
    }

    public static boolean over(double x, double y) {
        return at(x, y) != null;
    }

    public static void draw(GuiGraphics graphics, int mouseX, int mouseY) {
        List<Tab> row = shown();
        if (row.isEmpty()) return;
        Tab under = at(mouseX, mouseY);
        int x = left(row.size());
        graphics.pose().pushPose();
        graphics.pose().translate(0.0F, 0.0F, 200.0F);
        for (Tab tab : row) {
            graphics.blitSprite(tab.here ? HERE : tab == under ? OVER : PLAIN, x, TOP, SIZE, SIZE);
            graphics.renderItem(tab.icon, x + 4, TOP + 4);
            x += STEP;
        }
        if (under != null) graphics.renderTooltip(Minecraft.getInstance().font, under.name, mouseX, mouseY + 16);
        graphics.pose().popPose();
    }

    /** true when the click was on the row */
    public static boolean click(double x, double y, int button) {
        Tab tab = at(x, y);
        if (tab == null) return false;
        if (button != 0 || tab.here) return true;
        Minecraft minecraft = Minecraft.getInstance();
        minecraft.getSoundManager().play(SimpleSoundInstance.forUI(SoundEvents.UI_BUTTON_CLICK, 1.0F));
        // another station worked by hand: over to it, as Hands-On goes to a neighbour
        if (WfHandson.station(minecraft.level.getBlockState(tab.pos)) && DiegesisClientRuntime.goOver(tab.pos, 0.5F)) return true;
        FocusController.get().requestExit(); // closes the station at once, so the server opens the next table after it
        TinkerNetwork.getInstance().sendToServer(new StationTabPacket(tab.pos));
        return true;
    }

    /**
     * The crafting station's tab in a Tinkers' window: as if he had clicked the station itself, so it opens by hand.
     * False (the tab then opens its window) when he sneaks or stands too far away.
     */
    public static boolean back(BlockPos pos) {
        Minecraft minecraft = Minecraft.getInstance();
        LocalPlayer player = minecraft.player;
        if (player == null || minecraft.level == null || minecraft.gameMode == null || player.isShiftKeyDown() || player.isSpectator()
            || !WfHandson.station(minecraft.level.getBlockState(pos)) || !player.canInteractWithBlock(pos, 0.0)) {
            return false;
        }
        minecraft.getSoundManager().play(SimpleSoundInstance.forUI(SoundEvents.UI_BUTTON_CLICK, 1.0F));
        minecraft.tell(() -> { // not while the window is being drawn
            if (minecraft.player != player) return;
            player.closeContainer();
            Vec3 center = pos.getCenter();
            Vec3 eye = player.getEyePosition();
            Direction face = Direction.getNearest(eye.x - center.x, eye.y - center.y, eye.z - center.z);
            Vec3 at = center.add(face.getStepX() * 0.5, face.getStepY() * 0.5, face.getStepZ() * 0.5);
            minecraft.gameMode.useItemOn(player, InteractionHand.MAIN_HAND, new BlockHitResult(at, face, pos, false));
        });
        return true;
    }
}

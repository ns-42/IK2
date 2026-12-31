package wf.handson.tables;

import com.pockyl.diegesis.impl.client.ClientStation;
import com.pockyl.diegesis.impl.client.DiegesisClientRuntime;
import com.pockyl.diegesis.impl.client.focus.FocusController;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.Util;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.Nameable;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;
import org.apache.commons.lang3.tuple.Pair;
import slimeknights.tconstruct.common.network.TinkerNetwork;
import slimeknights.tconstruct.tables.network.StationTabPacket;
import wf.handson.WfHandson;

/**
 * 12-30 (user: "the tab should probably be somewhere in the hands-on thing"): the tables that touch the crafting station
 * as a row of buttons at the top of the hands-on view, and the way back from a Tinkers' window into the hands-on view.
 * The chests and barrels beside them have a button too (Stores), and the row stays over a chest opened with it.
 */
public final class HandsTabs {
    private static final ResourceLocation PLAIN = ResourceLocation.withDefaultNamespace("widget/button");
    private static final ResourceLocation OVER = ResourceLocation.withDefaultNamespace("widget/button_highlighted");
    private static final ResourceLocation HERE = ResourceLocation.withDefaultNamespace("widget/button_disabled");
    private static final int SIZE = 24;
    private static final int STEP = SIZE + 2;
    private static final int TOP = 4;

    private record Tab(BlockPos pos, ItemStack icon, Component name, boolean here, boolean store) {
    }

    private static List<Tab> tabs = List.of();
    private static BlockPos tabsOf;
    private static BlockPos tabsHere;
    private static long tabsAt;

    private HandsTabs() {
    }

    /** the table the open chest was reached from, and that chest */
    private static BlockPos storeFrom;
    private static BlockPos storeAt;
    private static long storeClicked;
    private static boolean inStore;

    /** none, unless he works by hand at a crafting station with a table or chest beside it, or has a chest open from there */
    private static List<Tab> shown() {
        Minecraft minecraft = Minecraft.getInstance();
        if (minecraft.level == null) return List.of();
        if (inStore && storeFrom != null && minecraft.screen instanceof AbstractContainerScreen<?>) return row(minecraft, storeFrom, storeAt);
        FocusController focus = FocusController.get();
        ClientStation station = focus.station();
        if (station == null || !focus.holdsScreen() || focus.hidesInterface() || station.isHeld() || station.isEntity()) return List.of();
        return row(minecraft, station.pos(), station.pos());
    }

    private static List<Tab> row(Minecraft minecraft, BlockPos station, BlockPos here) {
        long now = minecraft.level.getGameTime();
        if (!station.equals(tabsOf) || !here.equals(tabsHere) || now - tabsAt >= 10 || now < tabsAt) {
            tabsOf = station.immutable();
            tabsHere = here.immutable();
            tabsAt = now;
            tabs = look(minecraft, tabsOf, tabsHere);
        }
        return tabs;
    }

    private static List<Tab> look(Minecraft minecraft, BlockPos at, BlockPos here) {
        Level level = minecraft.level;
        if (!Tables.table(level, at)) return List.of();
        List<BlockPos> joined = Tables.joined(level, at);
        List<BlockPos> stores = Stores.beside(level, at, joined);
        if (joined.size() + stores.size() < 2) return List.of();
        List<Tab> found = new ArrayList<>();
        for (BlockPos pos : joined) found.add(tab(minecraft, pos, here, false));
        for (BlockPos pos : stores) found.add(tab(minecraft, pos, here, true));
        return found;
    }

    private static Tab tab(Minecraft minecraft, BlockPos pos, BlockPos here, boolean store) {
        BlockState state = minecraft.level.getBlockState(pos);
        BlockEntity entity = minecraft.level.getBlockEntity(pos);
        ItemStack icon = store ? storeIcon(minecraft, pos) : state.getBlock().getCloneItemStack(minecraft.level, pos, state);
        Component name = entity instanceof MenuProvider menu ? menu.getDisplayName()
            : entity instanceof Nameable named ? named.getDisplayName() : state.getBlock().getName();
        return new Tab(pos, icon, name, pos.equals(here), store);
    }

    /** with the block entity asked too: a Sophisticated chest has its wood and colours from there */
    private static ItemStack storeIcon(Minecraft minecraft, BlockPos pos) {
        return minecraft.level.getBlockState(pos).getCloneItemStack(face(minecraft.player, pos), minecraft.level, pos, minecraft.player);
    }

    /** the chests beside the tables of a Tinkers' window, as more tabs in its own strip */
    public static void addStores(List<Pair<ItemStack, BlockPos>> tabs) {
        Minecraft minecraft = Minecraft.getInstance();
        if (tabs.isEmpty() || minecraft.level == null || minecraft.player == null) return;
        List<BlockPos> tables = new ArrayList<>();
        for (Pair<ItemStack, BlockPos> tab : tabs) tables.add(tab.getRight());
        for (BlockPos pos : Stores.beside(minecraft.level, tables.get(0), tables)) tabs.add(Pair.of(storeIcon(minecraft, pos), pos));
    }

    /** a chest's tab in the window of the Tinkers' table at from: true = the chest is being opened, or is too far away */
    public static boolean toStore(BlockPos from, BlockPos pos) {
        Minecraft minecraft = Minecraft.getInstance();
        LocalPlayer player = minecraft.player;
        if (player == null || minecraft.level == null || Tables.table(minecraft.level, pos) || !Stores.store(minecraft.level.getBlockEntity(pos))) return false;
        if (!player.canInteractWithBlock(pos, 1.0)) {
            player.displayClientMessage(Component.translatable("wf_handson.too_far"), true);
            return true;
        }
        minecraft.getSoundManager().play(SimpleSoundInstance.forUI(SoundEvents.UI_BUTTON_CLICK, 1.0F));
        openStore(player, from, pos);
        return true;
    }

    private static void openStore(LocalPlayer player, BlockPos from, BlockPos pos) {
        storeFrom = from.immutable();
        storeAt = pos.immutable();
        storeClicked = Util.getMillis();
        use(player, pos);
    }

    private static int left(int count) {
        Minecraft minecraft = Minecraft.getInstance();
        int wide = count * STEP - 2;
        // a chest's window that reaches up to the row: beside it instead, where there is room
        if (minecraft.screen instanceof AbstractContainerScreen<?> window && window.getGuiTop() < TOP + SIZE + 2 && window.getGuiLeft() >= wide + 4) return 2;
        return (minecraft.getWindow().getGuiScaledWidth() - wide) / 2;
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
        LocalPlayer player = minecraft.player;
        if (player == null) return true;
        boolean station = WfHandson.station(minecraft.level.getBlockState(tab.pos));
        if (tab.store && !player.canInteractWithBlock(tab.pos, 1.0)) {
            player.displayClientMessage(Component.translatable("wf_handson.too_far"), true);
            return true;
        }
        BlockPos from = tabsOf;
        boolean fromStore = inStore && minecraft.screen instanceof AbstractContainerScreen<?>;
        if (fromStore && station && back(tab.pos)) return true;
        minecraft.getSoundManager().play(SimpleSoundInstance.forUI(SoundEvents.UI_BUTTON_CLICK, 1.0F));
        if (!fromStore) {
            // another station worked by hand: over to it, as Hands-On goes to a neighbour
            if (station && DiegesisClientRuntime.goOver(tab.pos, 0.5F)) return true;
            FocusController.get().requestExit(); // closes the station at once, so the server opens the next table after it
        }
        if (tab.store) {
            openStore(player, from, tab.pos);
        } else {
            inStore = false; // Tinkers' windows have their own tabs
            TinkerNetwork.getInstance().sendToServer(new StationTabPacket(tab.pos));
        }
        return true;
    }

    /** a window opens: the row stays over it when it is the chest just clicked, and until the windows are closed */
    public static void opening(boolean fromNothing, boolean window) {
        if (window && storeClicked != 0L && Util.getMillis() - storeClicked < 3000L) {
            storeClicked = 0L;
            inStore = true;
        } else if (fromNothing) {
            inStore = false;
        }
    }

    public static boolean inStore() {
        return inStore;
    }

    /** as if he had clicked the block himself */
    private static void use(LocalPlayer player, BlockPos pos) {
        Minecraft minecraft = Minecraft.getInstance();
        minecraft.tell(() -> { // not while the window is being drawn
            if (minecraft.player != player || minecraft.gameMode == null) return;
            if (player.containerMenu != player.inventoryMenu) player.closeContainer();
            minecraft.gameMode.useItemOn(player, InteractionHand.MAIN_HAND, face(player, pos));
        });
    }

    /** the middle of the side of the block that looks at him, or of the next best one where that would not open it */
    private static BlockHitResult face(LocalPlayer player, BlockPos pos) {
        Vec3 center = pos.getCenter();
        Vec3 eye = player.getEyePosition();
        Vec3 to = eye.subtract(center);
        Direction front = Stores.front(player.level().getBlockState(pos));
        Direction face = null;
        for (Direction side : Direction.values()) {
            if (side != front && (face == null || to.dot(Vec3.atLowerCornerOf(side.getNormal())) > to.dot(Vec3.atLowerCornerOf(face.getNormal())))) face = side;
        }
        Vec3 at = center.add(face.getStepX() * 0.5, face.getStepY() * 0.5, face.getStepZ() * 0.5);
        return new BlockHitResult(at, face, pos, false);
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
        use(player, pos);
        return true;
    }
}

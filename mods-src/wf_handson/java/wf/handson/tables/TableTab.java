package wf.handson.tables;

import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.AbstractButton;
import net.minecraft.client.gui.components.Tooltip;
import net.minecraft.client.gui.narration.NarrationElementOutput;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import slimeknights.tconstruct.common.network.TinkerNetwork;
import slimeknights.tconstruct.tables.network.StationTabPacket;

/** One tab over the crafting station's window, drawn with Tinkers' tab pictures where Tinkers' windows have theirs. */
public final class TableTab extends AbstractButton {
    private static final ResourceLocation ICONS = ResourceLocation.fromNamespaceAndPath("tconstruct", "textures/gui/icons.png");
    public static final int WIDTH = 26;
    public static final int STEP = WIDTH + 2;
    private final BlockPos pos;
    private final boolean here;
    private final ItemStack icon;

    public TableTab(int x, int y, Level level, BlockPos pos, boolean here) {
        super(x, y, WIDTH, 26, Component.empty());
        this.pos = pos;
        this.here = here;
        BlockState state = level.getBlockState(pos);
        this.icon = state.getBlock().getCloneItemStack(level, pos, state);
        Component name = level.getBlockEntity(pos) instanceof MenuProvider table ? table.getDisplayName() : state.getBlock().getName();
        setMessage(name);
        setTooltip(Tooltip.create(name));
    }

    @Override
    public void onPress() {
        if (!here) TinkerNetwork.getInstance().sendToServer(new StationTabPacket(pos));
    }

    @Override
    protected void renderWidget(GuiGraphics graphics, int mouseX, int mouseY, float partialTick) {
        graphics.blit(ICONS, getX(), getY(), 0, here ? 52.0F : 0.0F, 18.0F, WIDTH, 30, 256, 256);
        graphics.renderItem(icon, getX() + 5, getY() + 7);
    }

    @Override
    protected void updateWidgetNarration(NarrationElementOutput out) {
        defaultButtonNarrationText(out);
    }
}

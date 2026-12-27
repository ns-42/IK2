package wf.handson;

import com.pockyl.diegesis.api.client.ScreenOverlay;
import dev.shadowsoffire.apothic_enchanting.table.ApothEnchantmentMenu;
import dev.shadowsoffire.apothic_enchanting.table.EnchantmentTableStats;
import dev.shadowsoffire.apothic_enchanting.table.RavenEnchantmentMenu;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.ChatFormatting;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.Font;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.util.Mth;
import net.minecraft.world.level.Level;

/** Eterna, Quanta and Arcana beside Hands-On's book from the moment a table is opened, with Apothic Enchanting's own words under the pointer. */
public final class StatPanel implements ScreenOverlay {
    private static final int WIDE = 112;
    private static final int ROW = 21;
    private static final int HIGH = 3 * ROW + 7;
    private static final String[] NAMES = {"eterna", "quanta", "arcana"};
    private static final int[] INK = {0x66E070, 0xFF7A7A, 0xD08CFF};
    private static final int[] BAR = {0xFF3DB53D, 0xFFFC5454, 0xFFA800A8};
    private final float[] value = new float[3];
    private float table;
    private float most = 100.0F;

    /** Reads the three anew: what the server told while something lies on the table, else what the shelves round it give. */
    void read(Level level, BlockPos pos, LocalPlayer player) {
        if (player.containerMenu instanceof RavenEnchantmentMenu raven) {
            table = raven.getRavenStats().eterna();
            value[0] = table;
            value[1] = raven.getRavenStats().quanta();
            value[2] = raven.getRavenStats().arcana();
            most = 100.0F;
            return;
        }
        EnchantmentTableStats stats = ApothView.told();
        if (stats == null) stats = EnchantmentTableStats.gatherStats(level, pos);
        table = stats.tableEterna();
        value[0] = stats.eterna(player);
        value[1] = stats.quanta();
        value[2] = stats.arcana();
        most = value[0] < table ? value[0] : 100.0F;
    }

    @Override
    public void render(GuiGraphics graphics, int mouseX, int mouseY, float partialTick) {
        LocalPlayer player = Minecraft.getInstance().player;
        if (player == null || !(player.containerMenu instanceof ApothEnchantmentMenu)) return;
        Font font = Minecraft.getInstance().font;
        int left = graphics.guiWidth() - WIDE - 8;
        int top = (graphics.guiHeight() - HIGH) / 2;
        graphics.fill(left - 1, top - 1, left + WIDE + 1, top + HIGH + 1, 0xFF6B4F2C);
        graphics.fill(left, top, left + WIDE, top + HIGH, 0xE61C1510);
        int pointed = -1;
        for (int i = 0; i < 3; i++) {
            int y = top + 5 + i * ROW;
            String number = number(value[i]) + (i == 0 ? "" : "%");
            graphics.drawString(font, name(i), left + 6, y, INK[i]);
            graphics.drawString(font, number, left + WIDE - 6 - font.width(number), y, 0xFFFFFF);
            graphics.fill(left + 6, y + 10, left + WIDE - 6, y + 14, 0xFF3A2E22);
            graphics.fill(left + 6, y + 10, left + 6 + Math.round((WIDE - 12) * Mth.clamp(value[i] / 100.0F, 0.0F, 1.0F)), y + 14, BAR[i]);
            if (mouseX >= left && mouseX < left + WIDE && mouseY >= y - 3 && mouseY < y - 3 + ROW) pointed = i;
        }
        if (pointed >= 0) graphics.renderComponentTooltip(font, words(pointed), mouseX, mouseY);
    }

    private List<Component> words(int i) {
        List<Component> list = new ArrayList<>();
        String key = NAMES[i] + ".desc";
        list.add(name(i).withStyle(style -> style.withColor(INK[i])).append(text(key)));
        list.add(text(key + "2").withStyle(ChatFormatting.GRAY));
        if (i == 2) list.add(text(key + "3").withStyle(ChatFormatting.GRAY));
        if (i == 0) {
            list.add(text(key + "3", number(table), "100").withStyle(ChatFormatting.GRAY));
            if (most < 100.0F) list.add(text("eterna.limited.world_tier", number(most)).withStyle(ChatFormatting.RED));
        }
        return list;
    }

    private static MutableComponent name(int i) {
        return text(NAMES[i]);
    }

    private static MutableComponent text(String key, Object... with) {
        return Component.translatable("gui.apothic_enchanting.enchant." + key, with);
    }

    private static String number(float value) {
        return value == Math.round(value) ? String.valueOf(Math.round(value)) : String.format(java.util.Locale.ROOT, "%.1f", value);
    }

    /** It stands beside the book: clicks and keys go on to the table. */
    @Override
    public boolean beside() {
        return true;
    }

    @Override
    public boolean contains(double mouseX, double mouseY) {
        return false;
    }
}

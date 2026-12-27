package wf.handson;

import dev.shadowsoffire.apothic_enchanting.payloads.CluePayload;
import dev.shadowsoffire.apothic_enchanting.payloads.StatsPayload;
import dev.shadowsoffire.apothic_enchanting.table.ApothEnchantmentMenu;
import dev.shadowsoffire.apothic_enchanting.table.EnchantmentTableStats;
import dev.shadowsoffire.apothic_enchanting.table.RavenEnchantmentMenu;
import dev.shadowsoffire.apothic_enchanting.table.infusion.InfusionRecipe;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.ChatFormatting;
import net.minecraft.client.Minecraft;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.enchantment.Enchantment;
import net.minecraft.world.item.enchantment.EnchantmentInstance;

/** What Apothic Enchanting's window shows and vanilla's does not, kept for Hands-On's enchanting book. */
public final class ApothView {
    private static final List<List<EnchantmentInstance>> CLUES = new ArrayList<>(List.of(List.of(), List.of(), List.of()));
    private static final boolean[] ALL = new boolean[3];
    private static EnchantmentTableStats stats = EnchantmentTableStats.INVALID;

    public static boolean is(AbstractContainerMenu menu) {
        return menu instanceof ApothEnchantmentMenu;
    }

    public static boolean open() {
        LocalPlayer player = Minecraft.getInstance().player;
        return player != null && is(player.containerMenu);
    }

    public static void stats(StatsPayload msg) {
        stats = msg.stats();
        LocalPlayer player = Minecraft.getInstance().player;
        if (player != null && player.containerMenu instanceof ApothEnchantmentMenu menu) menu.setStats(stats);
    }

    public static void clue(CluePayload msg) {
        if (msg.slot() < 0 || msg.slot() > 2) return;
        CLUES.set(msg.slot(), List.copyOf(msg.clues()));
        ALL[msg.slot()] = msg.all();
    }

    /** The enchantments the runes tell of for an offer; null: nothing of ours, the book writes what it would. */
    public static List<EnchantmentInstance> clues(AbstractContainerMenu menu, int row) {
        return menu instanceof ApothEnchantmentMenu apoth && row >= 0 && row < 3 && apoth.enchantClue[row] != -1 ? CLUES.get(row) : null;
    }

    public static boolean many(AbstractContainerMenu menu, int row) {
        List<EnchantmentInstance> list = clues(menu, row);
        return list != null && list.size() > 1;
    }

    /** The words of an offer: a failed infusion says so, and the name is only followed by "?" while there is more to it. */
    public static Component words(AbstractContainerMenu menu, int row, Component written) {
        if (!(menu instanceof ApothEnchantmentMenu apoth) || row < 0 || row > 2) return written;
        if (apoth.enchantClue[row] == -1) {
            return row == 2 && infusable(apoth.getSlot(0).getItem())
                    ? Component.translatable("info.apothic_enchanting.infusion_failed") : written;
        }
        List<EnchantmentInstance> list = CLUES.get(row);
        if (list.size() > 1 && !ALL[row]) return written.copy().append("\u00A0.\u00A0.\u00A0.\u00A0?");
        if (list.size() == 1 && ALL[row]) {
            return Enchantment.getFullname(list.get(0).enchantment, list.get(0).level).copy().withStyle(style -> style.withColor((ChatFormatting) null));
        }
        return written;
    }

    public static boolean infusable(ItemStack stack) {
        return !stack.isEmpty() && Minecraft.getInstance().level != null
                && InfusionRecipe.findItemMatch(Minecraft.getInstance().level, stack.copyWithCount(1)) != null;
    }

    /** Eterna, Quanta and Arcana as they are now, or null while nothing lies on the table. */
    public static MutableComponent[] foot() {
        LocalPlayer player = Minecraft.getInstance().player;
        if (player == null || !open()) return null;
        // The Raven's table always tells: its three are what the player set, and at nought it offers nothing.
        if (player.containerMenu instanceof RavenEnchantmentMenu raven) {
            return new MutableComponent[] {line("eterna", String.valueOf(raven.getRavenStats().eterna())),
                    line("quanta", raven.getRavenStats().quanta() + "%"), line("arcana", raven.getRavenStats().arcana() + "%")};
        }
        float eterna = stats.eterna(player);
        if (eterna <= 0.0F && stats.quanta() <= 0.0F && stats.arcana() <= 0.0F) return null;
        return new MutableComponent[] {line("eterna", number(eterna)), line("quanta", number(stats.quanta()) + "%"),
                line("arcana", number(stats.arcana()) + "%")};
    }

    private static MutableComponent line(String stat, String value) {
        return Component.translatable("gui.apothic_enchanting.enchant." + stat).append(" " + value);
    }

    private static String number(float value) {
        return value == Math.round(value) ? String.valueOf(Math.round(value)) : String.format(java.util.Locale.ROOT, "%.1f", value);
    }
}

package wf.handson.tables;

import com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import slimeknights.tconstruct.tables.block.ITabbedBlock;

/**
 * The crafting station among Tinkers' tables (12-30, user: the crafting station we kept "doesn't have the functionality of
 * the one that we got rid of"): tables that touch are one workplace, with a tab for each in every window. Tinkers' own
 * tables ask the block whether it belongs (ITabbedBlock, StationBlockMixin) and do the rest themselves.
 */
public final class Tables {
    /** as many as Tinkers' tables join */
    private static final int MOST = 6;

    private Tables() {
    }

    public static boolean table(Level level, BlockPos pos) {
        return level.getBlockState(pos).getBlock() instanceof ITabbedBlock;
    }

    public static boolean open(Player player, Level level, BlockPos pos) {
        if (!level.isClientSide && player instanceof ServerPlayer who && level.getBlockEntity(pos) instanceof MenuProvider station) {
            who.openMenu(station, buf -> {
                buf.writeBlockPos(pos);
                CraftingStationMenu.writeSideSlotCounts(buf, level, pos, who);
            });
        }
        return true;
    }

    /** the tables joined to this one, itself included, in the order Tinkers' windows show them */
    public static List<BlockPos> joined(Level level, BlockPos start) {
        List<BlockPos> found = new ArrayList<>();
        Set<BlockPos> seen = new HashSet<>();
        Queue<BlockPos> next = new ArrayDeque<>();
        next.add(start);
        while (!next.isEmpty() && found.size() < MOST) {
            BlockPos pos = next.poll();
            if (!seen.add(pos) || !table(level, pos)) continue;
            found.add(pos);
            for (Direction to : Direction.values()) next.add(pos.relative(to));
        }
        found.sort(Comparator.<BlockPos>comparingInt(p -> p.getX() + p.getY() + p.getZ())
            .thenComparingInt(BlockPos::getY).thenComparingInt(BlockPos::getX).thenComparingInt(BlockPos::getZ));
        return found;
    }
}

package wf.handson;

import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import wf.handson.mixin.SideInvoker;

/** The crafting station's own search for the chests beside it. */
final class Sides {
    static boolean any(Level level, BlockPos pos, Player player) {
        try {
            return !SideInvoker.wfhandson$findSideHandlers(level, pos, player).isEmpty();
        } catch (Throwable t) {
            WfHandson.LOG.warn("[wf_handson] could not look for chests beside the crafting station, it keeps its window", t);
            return true;
        }
    }
}

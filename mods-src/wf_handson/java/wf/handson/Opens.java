package wf.handson;

import com.pockyl.diegesis.api.station.StationType;
import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.block.state.BlockState;

public record Opens(StationType.OpenCondition theirs) implements StationType.OpenCondition {
    @Override
    public boolean test(Player player, BlockPos pos, BlockState state) {
        return WfHandson.opens(player, pos, state) && theirs.test(player, pos, state);
    }
}

package wf.handson.mixin;

import java.util.Map;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.neoforged.neoforge.items.IItemHandler;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.gen.Invoker;

@Pseudo
@Mixin(targets = "com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu", remap = false)
public interface SideInvoker {
    @Invoker(value = "findSideHandlers", remap = false)
    static Map<Direction, IItemHandler> wfhandson$findSideHandlers(Level level, BlockPos pos, Player player) {
        throw new AssertionError();
    }
}

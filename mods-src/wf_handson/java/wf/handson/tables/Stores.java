package wf.handson.tables;

import java.util.ArrayList;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.Container;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.ChestBlock;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.level.block.state.properties.ChestType;

/**
 * 12-30 (user: "It's not registering sophisticated barrel in like the switching thing in the top"): the chests, barrels
 * and shulker boxes that touch the crafting station or a table joined to it. Not the limited barrels, which are worked by
 * clicking their front, and nothing as small as a hopper or a furnace.
 */
public final class Stores {
    private static final int MOST = 6;
    private static final int SMALLEST = 18;

    private Stores() {
    }

    public static List<BlockPos> beside(Level level, BlockPos station, List<BlockPos> joined) {
        List<BlockPos> found = new ArrayList<>();
        around(level, station, found);
        for (BlockPos table : joined) around(level, table, found);
        return found;
    }

    private static void around(Level level, BlockPos table, List<BlockPos> found) {
        for (Direction to : Direction.values()) {
            BlockPos pos = table.relative(to);
            if (found.size() >= MOST) return;
            if (found.contains(pos) || Tables.table(level, pos) || !store(level.getBlockEntity(pos))) continue;
            BlockPos other = otherHalf(level.getBlockState(pos), pos);
            if (other == null || !found.contains(other)) found.add(pos);
        }
    }

    static boolean store(BlockEntity entity) {
        if (entity == null) return false;
        boolean sophisticated = false;
        for (Class<?> c = entity.getClass(); c != null && c != BlockEntity.class; c = c.getSuperclass()) {
            String name = c.getName();
            if (name.equals("net.p3pp3rf1y.sophisticatedstorage.block.LimitedBarrelBlockEntity")) return false;
            if (name.equals("net.p3pp3rf1y.sophisticatedstorage.block.StorageBlockEntity")) sophisticated = true;
        }
        return sophisticated || entity instanceof MenuProvider && entity instanceof Container box && box.getContainerSize() >= SMALLEST;
    }

    /** the other half of a double chest, vanilla's or built like it */
    private static BlockPos otherHalf(BlockState state, BlockPos pos) {
        if (!state.hasProperty(BlockStateProperties.CHEST_TYPE) || !state.hasProperty(BlockStateProperties.HORIZONTAL_FACING)
            || state.getValue(BlockStateProperties.CHEST_TYPE) == ChestType.SINGLE) return null;
        return pos.relative(ChestBlock.getConnectedDirection(state));
    }
}

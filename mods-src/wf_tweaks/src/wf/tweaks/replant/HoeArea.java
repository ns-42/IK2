package wf.tweaks.replant;

import io.github.jamalam360.rightclickharvest.RightClickHarvest;
import java.util.LinkedHashSet;
import java.util.Set;
import net.minecraft.core.BlockPos;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.CropBlock;
import net.minecraft.world.level.block.NetherWartBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import org.violetmoon.quark.content.tweaks.module.HoeHarvestingModule;

/**
 * Right-click harvest with a hoe, kama or scythe. Right Click Harvest replants the crop that was clicked but also tells the
 * game "a block was broken", and Quark's Hoe Harvesting then broke the ripe crops around it, without planting them again.
 * Now Quark keeps still for that message, and the same crops around are harvested and replanted one by one.
 */
public final class HoeArea {
    private static final ThreadLocal<long[]> TOLD = ThreadLocal.withInitial(() -> new long[1]);
    private static boolean failed;

    private HoeArea() {
    }

    /** Right Click Harvest's own "block broken" begins and ends. */
    public static void telling(boolean now) {
        TOLD.get()[0] = now ? System.nanoTime() | 1L : 0L;
    }

    /** Is the "block broken" that Quark hears now the one of a crop that stays planted? */
    public static boolean replanting() {
        long since = TOLD.get()[0];
        return since != 0L && System.nanoTime() - since < 2_000_000_000L;
    }

    public static void around(Player player, Level level, InteractionHand hand, BlockHitResult hit) {
        if (level.isClientSide || hand != InteractionHand.MAIN_HAND || player.isSpectator() || player.isCrouching()) return;
        BlockPos base = hit.getBlockPos();
        BlockState state = level.getBlockState(base);
        if (!ripe(state) || state.is(RightClickHarvest.BLACKLIST) || state.is(RightClickHarvest.RADIUS_HARVEST_BLACKLIST)) return;
        ItemStack hoe = player.getMainHandItem();
        if (!HoeHarvestingModule.isHoe(hoe) || !level.mayInteract(player, base)) return;
        Set<BlockPos> crops = new LinkedHashSet<>();
        try {
            int range = HoeHarvestingModule.getRange(hoe);
            for (int x = 1 - range; x < range; x++) for (int z = 1 - range; z < range; z++) crops.add(base.offset(x, 0, z));
            TinkerArea.add(hoe, new UseOnContext(player, hand, hit), state, crops);
        } catch (Throwable t) {
            if (!failed) System.out.println("[wf_tweaks] harvest with a hoe: only part of the area (" + t + ")");
            failed = true;
        }
        crops.remove(base);
        for (BlockPos pos : crops) {
            if (hoe.isEmpty() || TinkerArea.broken(hoe)) return;
            if (ripe(level.getBlockState(pos))) RightClickHarvest.onBlockUse(player, level, hand, hit.withPosition(pos), false);
        }
    }

    private static boolean ripe(BlockState state) {
        if (state.getBlock() instanceof CropBlock crop) return crop.isMaxAge(state);
        return state.getBlock() instanceof NetherWartBlock && state.getValue(NetherWartBlock.AGE) >= 3;
    }
}

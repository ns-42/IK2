package wf.handson;

import com.pockyl.diegesis.api.client.motion.HandMotion;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.UnaryOperator;
import net.minecraft.Util;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.DoorBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.level.block.state.properties.BooleanProperty;
import net.minecraft.world.level.block.state.properties.DoorHingeSide;
import net.minecraft.world.level.block.state.properties.Property;

/**
 * Hands-On Vanilla pushes a door open by hand: it keeps drawing the clicked door as it was ("look") until the hand touches
 * it, then lets the new state show. Two cases that trick does not fit (user, 12-29); the hand motion itself is untouched:
 *
 * 1. Sliding doors (Create's andesite / brass / copper / train / framed glass door, the copycat sliding door). They open
 *    with a slide drawn by their own renderer, starting at once. The kept picture of the clicked half stood in the doorway
 *    while the panels were already sliding ("whatever part you click ... that little block just lingers"). For these no
 *    picture is kept.
 * 2. Double doors. Another mod (Quark here) opens the mirrored door in the same click. Hands-On plays one push for the pair,
 *    for whichever door changed first, and only kept THAT door's picture: its twin flipped at once, the pushed one a
 *    moment later. Now the twin's picture is kept until the same touch, so both swing together.
 *
 * Client only; reached from mixin.DoorsMixin alone.
 */
public final class Doors {
    /** how long after a twin's own change it still counts as "opened by this click" */
    private static final long SAME_CLICK = 300L;
    private static final Map<BlockPos, Long> TURNED = new ConcurrentHashMap<>();
    private static Class<?> slidingClass;
    private static boolean lookedUp;
    private static boolean saidSlide, saidTwin;

    private Doors() {
    }

    /** a door's OPEN just flipped (any cause); remembered for the twin test */
    public static boolean isTurn(BlockState before, BlockState now) {
        try {
            return before.getBlock() instanceof DoorBlock && now.is(before.getBlock()) && before.hasProperty(BlockStateProperties.OPEN)
                && before.getValue(BlockStateProperties.OPEN) != now.getValue(BlockStateProperties.OPEN);
        } catch (Throwable t) {
            return false;
        }
    }

    public static void turned(BlockPos pos) {
        long now = Util.getMillis();
        TURNED.values().removeIf(time -> now - time > 2000L);
        TURNED.put(pos.immutable(), now);
    }

    /** stands in for motion.look(pos, drawn, until) in Hands-On's door handler */
    public static HandMotion look(HandMotion motion, BlockPos pos, UnaryOperator<BlockState> drawn, String until) {
        Level level = motion.player().level();
        BlockState now = level.getBlockState(pos);
        BlockState shown = drawn.apply(now);
        if (shown == null || slides(shown) || slides(now)) {
            if (!saidSlide) {
                saidSlide = true;
                WfHandson.LOG.info("[wf_handson] sliding doors: Hands-On keeps no picture of the closed door while they slide ({})",
                    BuiltInRegistries.BLOCK.getKey(now.getBlock()));
            }
            return motion;
        }
        motion.look(pos, drawn, until);
        twin(motion, level, pos, shown, until);
        return motion;
    }

    private static void twin(HandMotion motion, Level level, BlockPos pos, BlockState shown, String until) {
        if (!(shown.getBlock() instanceof DoorBlock) || !shown.hasProperty(DoorBlock.FACING) || !shown.hasProperty(DoorBlock.HINGE)
            || !shown.hasProperty(DoorBlock.HALF) || !shown.hasProperty(DoorBlock.OPEN)) return;
        Direction facing = shown.getValue(DoorBlock.FACING);
        DoorHingeSide hinge = shown.getValue(DoorBlock.HINGE);
        // the mirrored door stands on the side away from the hinge, at the same height
        BlockPos at = pos.relative(hinge == DoorHingeSide.RIGHT ? facing.getCounterClockWise() : facing.getClockWise());
        BlockState other = level.getBlockState(at);
        if (!(other.getBlock() instanceof DoorBlock) || slides(other) || !other.hasProperty(DoorBlock.HINGE) || !other.hasProperty(DoorBlock.OPEN)
            || other.getValue(DoorBlock.FACING) != facing || other.getValue(DoorBlock.HINGE) == hinge
            || other.getValue(DoorBlock.HALF) != shown.getValue(DoorBlock.HALF)) return;
        boolean wasOpen = shown.getValue(DoorBlock.OPEN);
        if (other.getValue(DoorBlock.OPEN) != wasOpen) {
            // already different: either it flipped a moment ago in this same click, or it simply stood the other way
            Long when = TURNED.get(at);
            if (when == null) when = TURNED.get(at.above());
            if (when == null) when = TURNED.get(at.below());
            if (when == null || Util.getMillis() - when > SAME_CLICK) return;
        }
        motion.look(at, state -> state.hasProperty(DoorBlock.OPEN) ? state.setValue(DoorBlock.OPEN, wasOpen) : state, until);
        if (!saidTwin) {
            saidTwin = true;
            WfHandson.LOG.info("[wf_handson] double doors: both doors now wait for the same push");
        }
    }

    /** opens by sliding, drawn by its own renderer */
    public static boolean slides(BlockState state) {
        try {
            if (!lookedUp) {
                lookedUp = true;
                try {
                    slidingClass = Class.forName("com.simibubi.create.content.decoration.slidingDoor.SlidingDoorBlock", false, Doors.class.getClassLoader());
                } catch (Throwable notThere) {
                    slidingClass = null;
                }
            }
            if (slidingClass != null && slidingClass.isInstance(state.getBlock())) return true;
            if (BuiltInRegistries.BLOCK.getKey(state.getBlock()).getPath().contains("sliding_door")) return true;
            if (state.getBlock() instanceof DoorBlock) {
                for (Property<?> p : state.getProperties()) {
                    if (p instanceof BooleanProperty && p.getName().equals("visible")) return true;
                }
            }
        } catch (Throwable t) {
            // not a door we know anything about
        }
        return false;
    }
}

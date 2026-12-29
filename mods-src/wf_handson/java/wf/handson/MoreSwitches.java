package wf.handson;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.ButtonBlock;
import net.minecraft.world.level.block.LeverBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BooleanProperty;
import net.minecraft.world.level.block.state.properties.Property;

/**
 * Hands-On Vanilla plays its press motion for levers and buttons, but asks "is this vanilla's LeverBlock or ButtonBlock (or a
 * subclass)". Switches other mods wrote from scratch are missed: every lever, switch and button of Gauges and Switches
 * (its own SwitchBlock family), Create's analog lever, the light switches of Refurbished Furniture, the sconce lever.
 * This only says WHICH blocks get the motion; the motion is the mod's own, unchanged, with its own settings
 * (switches=, speed, camera, free hand). See mixin.MoreSwitchesMixin.
 *
 * A block counts when it is in the block tag wf_handson:hands/switch, in the list below (so it also works on a server whose
 * data lacks the tag), or one of the hand-worked switch classes of Gauges and Switches. Vanilla's own classes are left to the
 * mod, so nothing plays twice.
 */
public final class MoreSwitches {
    public static final TagKey<Block> TAG =
        TagKey.create(Registries.BLOCK, ResourceLocation.fromNamespaceAndPath("wf_handson", "hands/switch"));
    private static final Set<ResourceLocation> IDS = Set.of(
        ResourceLocation.fromNamespaceAndPath("create", "analog_lever"),
        ResourceLocation.fromNamespaceAndPath("create_connected", "linked_analog_lever"),
        ResourceLocation.fromNamespaceAndPath("refurbished_furniture", "light_lightswitch"),
        ResourceLocation.fromNamespaceAndPath("refurbished_furniture", "dark_lightswitch"),
        ResourceLocation.fromNamespaceAndPath("supplementaries", "sconce_lever"));
    /** Gauges and Switches: worked by a click of the hand. Contact mats, sensors, timers, receivers and gauges are not. */
    private static final String[] HAND = {"wile.rsgauges.blocks.BistableSwitchBlock", "wile.rsgauges.blocks.PulseSwitchBlock",
        "wile.rsgauges.blocks.DimmerSwitchBlock", "wile.rsgauges.blocks.LinkSenderSwitchBlock"};
    /** ... of these, the ones that spring back by themselves (the release is nobody's press) */
    private static final String[] PULSE = {"wile.rsgauges.blocks.PulseSwitchBlock"};
    private static final String[] KNOCK = {"wile.rsgauges.blocks.BistableKnockSwitchBlock", "wile.rsgauges.blocks.PulseKnockSwitchBlock"};
    private static final Map<Block, Byte> KNOWN = new ConcurrentHashMap<>();
    private static Class<?>[] hand, pulse, knock;
    private static boolean said;

    private MoreSwitches() {
    }

    /** a switch of another mod that should get the press motion */
    public static boolean is(BlockState state) {
        try {
            Block b = state.getBlock();
            if (b instanceof LeverBlock || b instanceof ButtonBlock) return false;
            return kind(b) != 0 || state.is(TAG);
        } catch (Throwable t) {
            return false;
        }
    }

    /** the state went from "before" to "now" because somebody pressed it (not because a button sprang back) */
    public static boolean pressed(BlockState before, BlockState now) {
        try {
            if (!now.is(before.getBlock()) || before == now || !is(before)) return false;
            Boolean was = powered(before), isNow = powered(now);
            if (was == null || isNow == null) return true;
            if (was.booleanValue() == isNow.booleanValue()) return false;
            return isNow || !springsBack(before.getBlock());
        } catch (Throwable t) {
            return false;
        }
    }

    private static Boolean powered(BlockState state) {
        for (Property<?> p : state.getProperties()) {
            if (p instanceof BooleanProperty bp && p.getName().equals("powered")) return state.getValue(bp);
        }
        return null;
    }

    private static boolean springsBack(Block b) {
        return kind(b) == 2 || BuiltInRegistries.BLOCK.getKey(b).getPath().contains("button");
    }

    /** 0 none, 1 stays where it was put, 2 springs back */
    private static byte kind(Block b) {
        Byte k = KNOWN.get(b);
        if (k != null) return k;
        if (hand == null) {
            hand = load(HAND);
            pulse = load(PULSE);
            knock = load(KNOCK);
        }
        byte v = 0;
        if (!any(knock, b)) {
            if (any(pulse, b)) v = 2;
            else if (any(hand, b) || IDS.contains(BuiltInRegistries.BLOCK.getKey(b))) v = 1;
        }
        KNOWN.put(b, v);
        if (v != 0 && !said) {
            said = true;
            WfHandson.LOG.info("[wf_handson] Hands-On's press motion also plays on switches of other mods (first: {})", BuiltInRegistries.BLOCK.getKey(b));
        }
        return v;
    }

    private static boolean any(Class<?>[] classes, Block b) {
        for (Class<?> c : classes) if (c.isInstance(b)) return true;
        return false;
    }

    private static Class<?>[] load(String[] names) {
        java.util.List<Class<?>> found = new java.util.ArrayList<>();
        for (String n : names) {
            try {
                found.add(Class.forName(n, false, MoreSwitches.class.getClassLoader()));
            } catch (Throwable notThere) {
                // that mod is not installed
            }
        }
        return found.toArray(new Class<?>[0]);
    }
}

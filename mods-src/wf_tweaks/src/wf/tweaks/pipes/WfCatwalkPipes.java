package wf.tweaks.pipes;

import com.simibubi.create.AllBlocks;
import com.simibubi.create.content.decoration.encasing.EncasedBlock;
import com.simibubi.create.content.fluids.pipes.FluidPipeBlock;
import com.simibubi.create.content.fluids.pipes.GlassFluidPipeBlock;
import com.simibubi.create.foundation.blockEntity.SyncedBlockEntity;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.fml.ModList;
import wf.tweaks.mixin.pipes.BePersistAccessor;

/**
 * Other fluid pipes inside Create Deco's catwalks and supports (user, 12-29: "only the copper pipe is able to be like encased
 * with the catwalks").
 *
 * Create Deco 2.2.0 only takes Create's own copper pipe (AllBlocks.FLUID_PIPE.isIn(stack)), and its encased blocks draw,
 * drop and hand back the copper pipe everywhere. A block per pipe kind and catwalk metal would be 136 new blocks; instead the
 * existing encased blocks REMEMBER which pipe went in: the pipe's block id sits in the block entity's NeoForge persistent data
 * under KEY. Create's SmartBlockEntity writes that tag to the world, to its client packets and into schematics / contraptions
 * by itself (write -> super.saveAdditional), so nothing has to be registered. No entry = copper = Deco's own behaviour, so
 * worlds from before are untouched.
 *
 * What counts as such a pipe: a block that extends Create's FluidPipeBlock, is not copper itself and not an encased block,
 * and is in the list below or in the block tag wf_tweaks:pipes_in_catwalks (the list keeps it working on a server whose data
 * lacks the tag).
 * Nothing in here touches a client class. Create Deco's classes are only touched through Deco (below) and only when the
 * mod is there.
 */
public final class WfCatwalkPipes {
    /** block id of the pipe inside, in BlockEntity.getPersistentData() */
    public static final String KEY = "wf_catwalk_pipe";
    public static final TagKey<Block> TAG =
        TagKey.create(Registries.BLOCK, ResourceLocation.fromNamespaceAndPath("wf_tweaks", "pipes_in_catwalks"));
    /** pipe -> its window form ("" = it has none) */
    private static final Map<String, String> BUILT_IN = new LinkedHashMap<>();
    static {
        BUILT_IN.put("createcasing:andesite_fluid_pipe", "createcasing:andesite_glass_fluid_pipe");
        BUILT_IN.put("createcasing:brass_fluid_pipe", "createcasing:brass_glass_fluid_pipe");
        BUILT_IN.put("createcasing:zinc_fluid_pipe", "createcasing:zinc_glass_fluid_pipe");
        BUILT_IN.put("createpropulsion:platinum_pipe", "createpropulsion:glass_platinum_pipe");
        BUILT_IN.put("loconautics:industrial_pipe", "loconautics:industrial_glass_pipe");
        BUILT_IN.put("creativeengineering:steel_pipe", "");
    }
    private static Boolean deco;
    private static boolean said;

    private WfCatwalkPipes() {
    }

    /** Create Deco (and with it Create) is installed */
    public static boolean deco() {
        Boolean d = deco;
        if (d == null) {
            try {
                d = ModList.get() != null && ModList.get().isLoaded("createdeco") && ModList.get().isLoaded("create");
            } catch (Throwable t) {
                d = false;
            }
            deco = d;
        }
        return d;
    }

    /** one of Deco's three blocks with a pipe inside (catwalk, catwalk with window, support) */
    public static boolean encased(Block b) {
        return deco() && Deco.encased(b);
    }

    /** a pipe other than copper that may go into a catwalk or support */
    public static boolean isOther(Block b) {
        try {
            if (!(b instanceof FluidPipeBlock) || b instanceof EncasedBlock || b == AllBlocks.FLUID_PIPE.get()) return false;
            ResourceLocation id = BuiltInRegistries.BLOCK.getKey(b);
            return BUILT_IN.containsKey(id.toString()) || b.builtInRegistryHolder().is(TAG);
        } catch (Throwable t) {
            return false;
        }
    }

    /** the pipe block a held item stands for, or null (copper and everything else) */
    public static Block fromStack(ItemStack stack) {
        if (stack == null || stack.isEmpty() || !(stack.getItem() instanceof BlockItem bi)) return null;
        return isOther(bi.getBlock()) ? bi.getBlock() : null;
    }

    /** the stored id as text, or null. Does not create the tag; safe from the chunk building threads. */
    public static String idOf(BlockEntity be) {
        if (be == null) return null;
        try {
            // the accessor is how every block entity looks once the mixin is on; the other branch only if it is not
            CompoundTag tag = be instanceof BePersistAccessor a ? a.wf$persistent() : be.getPersistentData();
            if (tag == null || !tag.contains(KEY, 8)) return null;
            String id = tag.getString(KEY);
            return id.isEmpty() ? null : id;
        } catch (Throwable t) {
            return null;
        }
    }

    public static String idAt(BlockGetter level, BlockPos pos) {
        try {
            return level == null ? null : idOf(level.getBlockEntity(pos));
        } catch (Throwable t) {
            return null;
        }
    }

    /** the pipe block for a stored id; null when nothing is stored or that block no longer exists (then: copper, as Deco does) */
    public static Block pipe(String id) {
        if (id == null) return null;
        ResourceLocation rl = ResourceLocation.tryParse(id);
        if (rl == null) return null;
        Block b = BuiltInRegistries.BLOCK.getOptional(rl).orElse(null);
        return b instanceof FluidPipeBlock && !(b instanceof EncasedBlock) ? b : null;
    }

    public static Block pipeAt(BlockGetter level, BlockPos pos) {
        return pipe(idAt(level, pos));
    }

    /** the window form of a pipe, or null when it has none */
    public static Block glassOf(Block pipe) {
        if (pipe == null) return null;
        ResourceLocation id = BuiltInRegistries.BLOCK.getKey(pipe);
        String known = BUILT_IN.get(id.toString());
        String[] tries;
        if (known != null) {
            if (known.isEmpty()) return null;
            tries = new String[] {known};
        } else {
            String ns = id.getNamespace(), p = id.getPath();
            tries = new String[] {ns + ":" + p.replace("fluid_pipe", "glass_fluid_pipe"), ns + ":glass_" + p,
                ns + ":" + p.replace("_pipe", "_glass_pipe")};
        }
        for (String t : tries) {
            ResourceLocation rl = ResourceLocation.tryParse(t);
            if (rl == null || rl.equals(id)) continue;
            Block g = BuiltInRegistries.BLOCK.getOptional(rl).orElse(null);
            if (g instanceof GlassFluidPipeBlock && !(g instanceof EncasedBlock)) return g;
        }
        return null;
    }

    /** writes the pipe into the encased block now standing at pos (both sides; the server tells the clients) */
    public static void store(Level level, BlockPos pos, Block pipe) {
        if (pipe == null) return;
        store(level, pos, BuiltInRegistries.BLOCK.getKey(pipe).toString());
    }

    public static void store(Level level, BlockPos pos, String id) {
        try {
            if (level == null || id == null) return;
            BlockState state = level.getBlockState(pos);
            if (!encased(state.getBlock())) return;
            BlockEntity be = level.getBlockEntity(pos);
            if (be == null || id.equals(idOf(be))) return;
            be.getPersistentData().putString(KEY, id);
            be.setChanged();
            if (!level.isClientSide) {
                if (be instanceof SyncedBlockEntity s) s.sendData();
                else level.sendBlockUpdated(pos, state, state, 2);
                if (!said) {
                    said = true;
                    System.out.println("[wf_tweaks] catwalk pipes: a " + id + " sits inside " + BuiltInRegistries.BLOCK.getKey(state.getBlock())
                        + " (remembered in the block; it is drawn and given back as that pipe)");
                }
            }
        } catch (Throwable t) {
            System.out.println("[wf_tweaks] catwalk pipes: could not remember the pipe at " + pos + ": " + t);
        }
    }

    /**
     * The drops of an encased block with the remembered pipe in the place of Create's copper one (every loot table for these
     * blocks, Deco's and the pack's own, has a create:fluid_pipe entry). Null = nothing to change.
     */
    public static List<ItemStack> swapDrops(List<ItemStack> drops, BlockEntity be) {
        try {
            Block pipe = pipe(idOf(be));
            if (pipe == null || drops == null || drops.isEmpty()) return null;
            Item mine = pipe.asItem(), copper = AllBlocks.FLUID_PIPE.get().asItem();
            if (mine == Items.AIR || mine == copper) return null;
            List<ItemStack> out = null;
            for (int i = 0; i < drops.size(); i++) {
                ItemStack st = drops.get(i);
                if (st == null || st.isEmpty() || st.getItem() != copper) continue;
                if (out == null) out = new ArrayList<>(drops);
                out.set(i, new ItemStack(mine, st.getCount()));
            }
            return out;
        } catch (Throwable t) {
            return null;
        }
    }

    /** client: the pipe a block entity held before a packet from the server was read ("" = none); see SmartBeClientReadMixin */
    public static final ThreadLocal<String> SEEN = new ThreadLocal<>();

    /** per thread: what a method found at its start and needs again at its end (the block entity is replaced in between) */
    public static final ThreadLocal<String> CARRY = new ThreadLocal<>();

    public static String take() {
        String id = CARRY.get();
        if (id != null) CARRY.remove();
        return id;
    }
}

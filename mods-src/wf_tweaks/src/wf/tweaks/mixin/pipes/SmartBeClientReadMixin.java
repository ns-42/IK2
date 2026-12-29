package wf.tweaks.mixin.pipes;

import com.simibubi.create.foundation.blockEntity.SmartBlockEntity;
import java.util.Objects;
import net.minecraft.core.HolderLookup;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.pipes.WfCatwalkPipes;

/**
 * Client: when the server's data for a catwalk or support changes which pipe is inside, that spot is drawn again (the pipe's
 * look is chosen while the chunk is built, and the block itself did not change). No client class is named here: this runs
 * through Level, and only where Level says it is the client.
 */
@Mixin(value = SmartBlockEntity.class, remap = false)
public abstract class SmartBeClientReadMixin {
    @Inject(method = "readClient", at = @At("HEAD"), remap = false, require = 0)
    private void wf$before(CompoundTag tag, HolderLookup.Provider registries, CallbackInfo ci) {
        BlockEntity be = (BlockEntity) (Object) this;
        if (!WfCatwalkPipes.encased(be.getBlockState().getBlock())) return;
        String id = WfCatwalkPipes.idOf(be);
        WfCatwalkPipes.SEEN.set(id == null ? "" : id);
    }

    @Inject(method = "readClient", at = @At("RETURN"), remap = false, require = 0)
    private void wf$after(CompoundTag tag, HolderLookup.Provider registries, CallbackInfo ci) {
        String before = WfCatwalkPipes.SEEN.get();
        if (before == null) return;
        WfCatwalkPipes.SEEN.remove();
        BlockEntity be = (BlockEntity) (Object) this;
        String now = WfCatwalkPipes.idOf(be);
        if (Objects.equals(before.isEmpty() ? null : before, now)) return;
        Level level = be.getLevel();
        if (level == null || !level.isClientSide) return;
        BlockState st = be.getBlockState();
        level.sendBlockUpdated(be.getBlockPos(), st, st, 8);
    }
}

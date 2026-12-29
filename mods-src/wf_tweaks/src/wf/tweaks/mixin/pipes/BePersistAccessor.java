package wf.tweaks.mixin.pipes;

import net.minecraft.nbt.CompoundTag;
import net.minecraft.world.level.block.entity.BlockEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Accessor;

/** NeoForge's per-block-entity data tag WITHOUT creating it (getPersistentData() makes an empty one, which would then be saved) */
@Mixin(BlockEntity.class)
public interface BePersistAccessor {
    @Accessor(value = "customPersistentData", remap = false)
    CompoundTag wf$persistent();
}

package wf.tweaks.mixin.dh;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Overwrite;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;

/**
 * Distant Horizons worked out the hash of a chunk position with Objects.hash(x, z), which makes three small objects
 * per call. Its chunk update queue asks for that hash millions of times a second while the player travels: 300 to
 * 400 MB of garbage every second. Same number, worked out directly.
 */
@Pseudo
@Mixin(targets = "com.seibel.distanthorizons.core.pos.DhChunkPos", remap = false)
public abstract class DhChunkPosMixin {
    @Shadow(remap = false)
    protected int x;
    @Shadow(remap = false)
    protected int z;

    /**
     * @author wf_tweaks
     * @reason the same value as Objects.hash(x, z) without making objects
     */
    @Overwrite(remap = false)
    public int hashCode() {
        return 31 * (31 + this.x) + this.z;
    }
}

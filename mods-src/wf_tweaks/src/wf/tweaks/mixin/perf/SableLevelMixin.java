package wf.tweaks.mixin.perf;

import net.minecraft.world.level.Level;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import wf.tweaks.perf.WfHasLevel;

@Pseudo
@Mixin(targets = "dev.ryanhcode.sable.util.LevelAccelerator", remap = false)
public abstract class SableLevelMixin implements WfHasLevel {
    @Shadow(remap = false)
    @Final
    private Level level;

    @Override
    public Level wf$level() {
        return this.level;
    }
}

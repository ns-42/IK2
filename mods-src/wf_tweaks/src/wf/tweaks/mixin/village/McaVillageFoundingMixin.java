package wf.tweaks.mixin.village;

import net.conczin.mca.server.world.data.Building;
import net.conczin.mca.server.world.data.VillageManager;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.village.WfVillagePlaces;

/** processBuilding is the automatic way (villagers reporting rooms and bells); the blueprint does not pass here. */
@Mixin(value = VillageManager.class, remap = false)
public abstract class McaVillageFoundingMixin {
    @Shadow @Final private ServerLevel world;
    @Shadow @Final public java.util.Set<BlockPos> cache;

    @Inject(method = "processBuilding", at = @At("HEAD"), cancellable = true, remap = false)
    private void wf$onlyRealVillages(BlockPos pos, CallbackInfoReturnable<Building.validationResult> cir) {
        try {
            if (WfVillagePlaces.refuse(this.world, (VillageManager) (Object) this, pos)) {
                this.cache.remove(pos);
                cir.setReturnValue(Building.validationResult.NOT_IN_BUILDING);
            }
        } catch (RuntimeException e) {
            // unknown spot: leave it to MCA
        }
    }

    @Inject(method = "tick", at = @At("HEAD"), remap = false)
    private void wf$review(CallbackInfo ci) {
        if (this.world == null || this.world.getGameTime() % 200L != 57L) return;
        try {
            WfVillagePlaces.review(this.world, (VillageManager) (Object) this);
        } catch (RuntimeException e) {
            // next time
        }
    }
}

package wf.tweaks.mixin.kingdoms;

import dev.otectus.mcakingdoms.api.SettlementCandidate;
import java.util.stream.Stream;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.kingdoms.WfKingdomPlaces;

@Pseudo
@Mixin(targets = "dev.otectus.mcakingdoms.settlement.PoiClusterDetector", remap = false)
public abstract class KingdomsPoiVillagesMixin {
    @Inject(method = "detect", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private void wf$onlyVillages(ServerLevel level, BlockPos center, int radiusChunks,
                                 CallbackInfoReturnable<Stream<SettlementCandidate>> cir) {
        Stream<SettlementCandidate> found = cir.getReturnValue();
        if (found != null) {
            cir.setReturnValue(WfKingdomPlaces.onlyVillages(level, found));
        }
    }
}

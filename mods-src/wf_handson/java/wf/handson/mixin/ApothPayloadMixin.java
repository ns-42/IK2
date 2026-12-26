package wf.handson.mixin;

import dev.shadowsoffire.apothic_enchanting.payloads.CluePayload;
import dev.shadowsoffire.apothic_enchanting.payloads.StatsPayload;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.ApothView;

/** Apothic Enchanting gives these to its own window only. */
@Pseudo
@Mixin(targets = "dev.shadowsoffire.apothic_enchanting.ApothEnchClient", remap = false)
abstract class ApothPayloadMixin {
    @Inject(method = "handleCluePayload", at = @At("HEAD"), remap = false)
    private static void wfhandson$clue(CluePayload msg, CallbackInfo ci) {
        ApothView.clue(msg);
    }

    @Inject(method = "handleStatsPayload", at = @At("HEAD"), remap = false)
    private static void wfhandson$stats(StatsPayload msg, CallbackInfo ci) {
        ApothView.stats(msg);
    }
}

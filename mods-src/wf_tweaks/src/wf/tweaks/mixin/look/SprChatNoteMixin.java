package wf.tweaks.mixin.look;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.look.WfQuiet;

/**
 * Sound Physics Aeronautics watches the sound sliders; whenever one comes back from zero it repairs its sound sources and
 * then writes "SPR Aeronautics detected an audio transition; ..." into the chat (AudioSourceRecovery.observeVolume ->
 * recover(reason, true) -> NeoForgeRuntimeDiagnostics shows the pending note). Ji AFK Cinematic moves a slider when its
 * cinematic starts, so every cinematic began with that line (user, 12-28: "I wish it would just shut up"). The mod has no
 * setting for it. The repair still happens; only the chat line is dropped (the first one is written to the log).
 */
@Pseudo
@Mixin(targets = "com.sonicether.soundphysics.AudioSourceRecovery", remap = false)
public abstract class SprChatNoteMixin {
    @Inject(method = "consumePendingChatNote", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private static void wf$quiet(CallbackInfoReturnable<String> cir) {
        String note = cir.getReturnValue();
        if (note != null) {
            WfQuiet.sprNote(note);
            cir.setReturnValue(null);
        }
    }
}

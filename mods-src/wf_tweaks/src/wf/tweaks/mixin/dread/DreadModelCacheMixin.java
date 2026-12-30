package wf.tweaks.mixin.dread;

import net.minecraft.client.model.HumanoidModel;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.dread.client.WfDreadClient;

/**
 * Ragdollified draws a modded humanoid's ragdoll with a HumanoidModel it remembered for that mob, else with the vanilla
 * human model, which does not fit the 128x64 pictures of the Dread knight, lich and ghoul. Hands it the copy made from
 * the mod's own model when it has none.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientMobModelCache", remap = false)
public abstract class DreadModelCacheMixin {
    @Inject(method = "getModel", at = @At("RETURN"), cancellable = true, require = 0, remap = false)
    private static void wf$dread(String mobType, CallbackInfoReturnable<HumanoidModel<?>> cir) {
        try {
            if (cir.getReturnValue() == null && mobType != null && mobType.startsWith("iceandfire:dread_")) {
                HumanoidModel<?> copy = WfDreadClient.ragdollModel(mobType);
                if (copy != null) {
                    cir.setReturnValue(copy);
                }
            }
        } catch (Throwable ignored) {
            // the mod's own answer stands
        }
    }
}

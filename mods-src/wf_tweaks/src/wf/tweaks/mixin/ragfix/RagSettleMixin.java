package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.MobModelHelper;
import com.raiiiden.ragdollified.client.ClientRagdoll;
import java.util.Map;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.perf.WfPerf;

/**
 * 12-30 (user: the corpse "takes like a little while to show up"): the server puts a player's corpse down where the
 * client says the ragdoll came to rest, and otherwise only when its waiting time is over. A player with an MCA look gets
 * an MCA villager's ragdoll (wf_layers, RagdollOutlawMixin), which counted as a mob's and was never reported. Such a body
 * still carries the player's uuid, so for the report and for the change from ragdoll to corpse it counts as a player's.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollified.client.ClientRagdollManager", remap = false)
public abstract class RagSettleMixin {
    @Shadow(remap = false)
    @Final
    private static Map<Integer, Integer> playerRagdollGenerations;

    @Redirect(method = {"tickSettleReports", "handOffPlayerRagdoll"}, at = @At(value = "INVOKE",
        target = "Lcom/raiiiden/ragdollified/client/ClientRagdoll;isPlayer()Z"), require = 0, remap = false)
    private static boolean wf$playersBody(ClientRagdoll ragdoll) {
        return ragdoll.isPlayer()
            || WfPerf.ragCorpse && ragdoll.getPlayerUUID() != null && MobModelHelper.isHumanoidModelType(ragdoll.getModelType());
    }

    /** counted per death, so that the corpse of an earlier death can't take away the ragdoll of a new one */
    @Inject(method = "offerSpawn", at = @At("HEAD"), require = 0, remap = false)
    private static void wf$count(ClientRagdoll.SpawnData data, CallbackInfo ci) {
        if (WfPerf.ragCorpse && !data.isPlayer && data.playerUUID != null) {
            playerRagdollGenerations.merge(data.originalEntityId, 1, Integer::sum);
        }
    }
}

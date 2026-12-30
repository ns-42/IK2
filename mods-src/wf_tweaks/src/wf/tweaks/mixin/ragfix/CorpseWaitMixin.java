package wf.tweaks.mixin.ragfix;

import com.raiiiden.ragdollified.api.RagdollifiedServerApi;
import com.raiiiden.ragdollifiedpc.server.PendingCorpse;
import com.raiiiden.ragdollifiedpc.server.PendingCorpseStore;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerPlayer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.perf.WfPerf;

/**
 * 12-30 (user: "you go back to where you died, and then the corpse just isn't there, and then it takes like a little while
 * to show up"): on the server a dead player's corpse is only a note until his client reports where the ragdoll came to
 * rest. While he was alive again and far from the place, the waiting time (corpseSettleTimeoutTicks) started over every
 * tick, so it only began to run when he was back. It no longer starts over, and once he has respawned out of reach of the
 * body - nobody will report it then - the corpse is put down 3 seconds later. Server side.
 */
@Pseudo
@Mixin(targets = "com.raiiiden.ragdollifiedpc.server.CorpseManager", remap = false)
public abstract class CorpseWaitMixin {
    private static final int WF$AWAY_TICKS = 60;
    private static int wf$said;

    @Inject(method = "onServerTick", at = @At("HEAD"), require = 0, remap = false)
    private static void wf$dontWaitForTheOwner(MinecraftServer server, CallbackInfo ci) {
        if (!WfPerf.ragCorpse) {
            return;
        }
        PendingCorpseStore store = PendingCorpseStore.get(server.overworld());
        if (store.pending.isEmpty()) {
            return;
        }
        long soon = (long) server.getTickCount() + WF$AWAY_TICKS;
        double reach = RagdollifiedServerApi.getPhysicsDistance();
        for (PendingCorpse p : store.pending.values()) {
            if (p.settleOrigin != null || p.deadlineTick <= soon) {
                continue;
            }
            ServerPlayer owner = server.getPlayerList().getPlayer(p.owner);
            if (owner == null || owner.isDeadOrDying()) {
                continue;
            }
            if (!owner.level().dimension().equals(p.dimension) || owner.position().distanceToSqr(p.deathPos) > reach * reach) {
                p.deadlineTick = soon;
                if (wf$said++ < 20) {
                    System.out.println("[wf_tweaks] corpse: " + p.name + " respawned out of reach of the body, it is put down in 3 s at "
                        + (int) Math.floor(p.deathPos.x) + " " + (int) Math.floor(p.deathPos.y) + " " + (int) Math.floor(p.deathPos.z));
                }
            }
        }
    }

    /** the distance beyond which the waiting time started over */
    @Redirect(method = "onServerTick", at = @At(value = "INVOKE",
        target = "Lcom/raiiiden/ragdollified/api/RagdollifiedServerApi;getPhysicsDistance()D"), require = 0, remap = false)
    private static double wf$neverStartOver() {
        return WfPerf.ragCorpse ? 1.0E9 : RagdollifiedServerApi.getPhysicsDistance();
    }
}

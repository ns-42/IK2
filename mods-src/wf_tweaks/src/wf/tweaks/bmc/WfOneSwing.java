package wf.tweaks.bmc;

import bmc_re.better_mob_combat.api.MobCombatState;
import bmc_re.better_mob_combat.logic.ExternalAttackCompat;
import bmc_re.better_mob_combat.logic.MobCombatLogic;
import java.util.Collections;
import java.util.Map;
import java.util.WeakHashMap;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.Mob;

/**
 * One swing per attack. Better Mob Combat turns a mob's attack into a timed one: half a second after doHurtTarget it plays the
 * weapon's move and lands the hit. For mobs with an attack method of their own (MCA people, the knights, Easy NPC, summoned
 * undead, valkyries ...) it also plays the move on swing(), which nearly every attack goal calls right before doHurtTarget:
 * every blow was swung twice, 10 ticks apart. So an armed mob's swing() waits one tick. If an attack began in the meantime,
 * that is the swing; if not (a mob that deals its damage some other way), it is played as before.
 */
public final class WfOneSwing {
    private static final Map<Mob, InteractionHand> WAITING = Collections.synchronizedMap(new WeakHashMap<>());
    private static boolean playing;
    private static final java.util.Set<String> SAID = Collections.synchronizedSet(new java.util.HashSet<>());

    private WfOneSwing() {
    }

    /** true: the swing is taken care of here (or not needed) */
    public static boolean hold(Mob mob, InteractionHand hand) {
        if (playing || mob.level().isClientSide || !ExternalAttackCompat.needsVisualBridge(mob) || !MobCombatLogic.isEligible(mob)) return false;
        MobCombatState state = (MobCombatState) mob;
        if (state.bmc$getPendingAttack() == null && state.bmc$getAttackCooldown() <= 0) WAITING.put(mob, hand);
        return true;
    }

    /** Better Mob Combat took the attack over: its own swing follows */
    public static void attackBegan(Mob mob) {
        if (WAITING.isEmpty() || WAITING.remove(mob) == null) return;
        String type = String.valueOf(mob.getType());
        if (SAID.size() < 12 && SAID.add(type)) System.out.println("[wf_tweaks] one swing per attack: " + type);
    }

    /** a mob's next tick: nothing came of it, so show the swing */
    public static void tick(Mob mob) {
        if (WAITING.isEmpty()) return;
        InteractionHand hand = WAITING.remove(mob);
        if (hand == null || !mob.isAlive()) return;
        playing = true;
        try {
            ExternalAttackCompat.handleSwing(mob, hand);
        } finally {
            playing = false;
        }
    }
}

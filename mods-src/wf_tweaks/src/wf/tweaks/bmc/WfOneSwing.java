package wf.tweaks.bmc;

import net.minecraft.world.InteractionHand;
import net.minecraft.world.entity.Mob;

/**
 * One swing per attack. Better Mob Combat turns a mob's attack into a timed one: half a second after doHurtTarget it plays the
 * weapon's move and lands the hit. For mobs with an attack method of their own it also plays the move on swing(), which MCA
 * people and the knights call right before doHurtTarget, so every blow was swung twice, 10 ticks apart.
 */
public final class WfOneSwing {
    private static boolean said;

    private WfOneSwing() {
    }

    /** true: Better Mob Combat will swing for this mob itself in a moment */
    private static boolean swingsLater(Mob mob) {
        try {
            return bmc_re.better_mob_combat.logic.MobCombatLogic.isEligible(mob);
        } catch (LinkageError e) {
            return false;       // not installed: the plain swing is all there is
        }
    }

    public static void swing(Mob mob, InteractionHand hand) {
        if (!swingsLater(mob)) {
            mob.swing(hand);
        } else if (!said) {
            said = true;
            System.out.println("[wf_tweaks] one swing per attack (first: " + mob.getName().getString() + ")");
        }
    }
}

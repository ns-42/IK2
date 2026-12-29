package wf.tweaks.aetherfall;

import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.damagesource.DamageTypes;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.Vec3;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent;
import net.neoforged.neoforge.event.entity.player.PlayerEvent;
import wf.tweaks.perf.WfPerf;

/**
 * Falling out of the Aether: the Aether mod hands the player to the top of the sky of the world below and the fall goes
 * on from there. In the pack a player was killed by fall damage a quarter of a second after that hand-over, still at
 * the height he arrived at, so the body was left up in the sky. Until the cause is known this does two things:
 *
 * records (always, unless aetherFall=off): fall damage on a player within 200 ticks of any change of dimension, and a
 * "you are on the ground" report while he is still at the height he arrived at, each with the caller's stack;
 *
 * guards (aetherFall=guard, the default): the fall is counted from the sky of the new world only (the distance fallen
 * inside the Aether is dropped at the hand-over), and fall damage that arrives while the player is still within four
 * blocks of the height he arrived at is refused, because that cannot be a landing. The landing at the end of the long
 * fall is not touched.
 */
@EventBusSubscriber(modid = "wf_tweaks")
public final class WfAetherFall {
    private static final ResourceLocation AETHER = ResourceLocation.fromNamespaceAndPath("aether", "the_aether");
    private static final int WINDOW = 200;
    private static final double NEAR = 4.0;
    private static final int MAX_NOTES = 3;
    private static final int FRAMES = 25;
    private static final Map<UUID, Arrival> ARRIVALS = new ConcurrentHashMap<>();

    private static final class Arrival {
        final int tick;
        final double y;
        final boolean fromAether;
        final String from;
        final String to;
        int damageNotes;
        int groundNotes;

        Arrival(int tick, double y, boolean fromAether, String from, String to) {
            this.tick = tick;
            this.y = y;
            this.fromAether = fromAether;
            this.from = from;
            this.to = to;
        }
    }

    private WfAetherFall() {
    }

    private static int now(ServerPlayer player) {
        return player.getServer() == null ? 0 : player.getServer().getTickCount();
    }

    /** The arrival of this player if it is still fresh, else null (and forgotten). */
    private static Arrival fresh(ServerPlayer player) {
        Arrival a = ARRIVALS.get(player.getUUID());
        if (a == null) {
            return null;
        }
        int age = now(player) - a.tick;
        if (age < 0 || age > WINDOW) {
            ARRIVALS.remove(player.getUUID());
            return null;
        }
        return a;
    }

    @SubscribeEvent
    public static void changed(PlayerEvent.PlayerChangedDimensionEvent e) {
        try {
            if (WfPerf.aetherFall == 0 || !(e.getEntity() instanceof ServerPlayer player)) {
                return;
            }
            ResourceKey<Level> from = e.getFrom();
            ResourceKey<Level> to = e.getTo();
            boolean fromAether = AETHER.equals(from.location()) && !AETHER.equals(to.location());
            double y = player.getY();
            ARRIVALS.put(player.getUUID(), new Arrival(now(player), y, fromAether, from.location().toString(), to.location().toString()));
            if (!fromAether) {
                return;
            }
            int top = player.level().getMaxBuildHeight();
            boolean atTop = Math.abs(top - y) <= NEAR;
            float fallen = player.fallDistance;
            boolean reset = WfPerf.aetherFall == 2 && atTop;
            if (reset) {
                player.resetFallDistance();
            }
            System.out.println("[wf_tweaks] aether fall: " + player.getGameProfile().getName() + " left " + from.location() + " for "
                + to.location() + " at " + at(player.position()) + " (top of the world " + top + "), had fallen "
                + num(fallen) + " blocks, onGround=" + player.onGround() + ", speed " + at(player.getDeltaMovement())
                + (reset ? "; the fall is counted from here" : atTop ? "; nothing changed (aetherFall=log)" : "; not at the top, nothing changed"));
        } catch (Throwable t) {
            // a helper only: never in the way of a change of dimension
        }
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void damage(LivingIncomingDamageEvent e) {
        try {
            if (WfPerf.aetherFall == 0 || !(e.getEntity() instanceof ServerPlayer player) || !e.getSource().is(DamageTypes.FALL)) {
                return;
            }
            Arrival a = fresh(player);
            if (a == null) {
                return;
            }
            boolean near = Math.abs(player.getY() - a.y) <= NEAR;
            boolean refuse = WfPerf.aetherFall == 2 && a.fromAether && near;
            if (a.damageNotes < MAX_NOTES) {
                a.damageNotes++;
                System.out.println(block("fall damage after a change of dimension" + (refuse ? " - REFUSED (still at the height of arrival)" : ""),
                    player, a, "amount " + num(e.getAmount())));
            }
            if (refuse) {
                e.setCanceled(true);
            }
        } catch (Throwable t) {
            // a helper only
        }
    }

    /** From ServerPlayer.doCheckFallDamage: who says the player stands on something while he is still up where he arrived. */
    public static void ground(ServerPlayer player, double dy, boolean onGround) {
        try {
            if (!onGround || WfPerf.aetherFall == 0) {
                return;
            }
            Arrival a = fresh(player);
            if (a == null || !a.fromAether || a.groundNotes >= MAX_NOTES || Math.abs(player.getY() - a.y) > NEAR) {
                return;
            }
            a.groundNotes++;
            System.out.println(block("reported ON THE GROUND at the height of arrival", player, a, "moved down " + num(-dy)));
        } catch (Throwable t) {
            // a helper only
        }
    }

    @SubscribeEvent
    public static void left(PlayerEvent.PlayerLoggedOutEvent e) {
        ARRIVALS.remove(e.getEntity().getUUID());
    }

    private static String block(String what, ServerPlayer player, Arrival a, String extra) {
        StringBuilder b = new StringBuilder("[wf_tweaks] aether fall: ").append(what).append('\n');
        b.append("    player ").append(player.getGameProfile().getName())
            .append(" in ").append(player.level().dimension().location())
            .append(" at ").append(at(player.position()))
            .append(", arrived at y ").append(num(a.y)).append(" from ").append(a.from).append(" to ").append(a.to)
            .append(' ').append(now(player) - a.tick).append(" ticks ago\n");
        b.append("    ").append(extra)
            .append(", fallDistance ").append(num(player.fallDistance))
            .append(", onGround ").append(player.onGround())
            .append(", speed ").append(at(player.getDeltaMovement()))
            .append(", mode ").append(WfPerf.aetherFall == 2 ? "guard" : "log").append('\n');
        StackTraceElement[] st = new Throwable().getStackTrace();
        int n = 0;
        for (StackTraceElement s : st) {
            if (s.getClassName().startsWith("wf.tweaks.aetherfall")) {
                continue;
            }
            b.append("      at ").append(s.getClassName()).append('.').append(s.getMethodName()).append(':').append(s.getLineNumber()).append('\n');
            if (++n >= FRAMES) {
                break;
            }
        }
        return b.toString();
    }

    private static String at(Vec3 v) {
        return "(" + num(v.x) + ", " + num(v.y) + ", " + num(v.z) + ")";
    }

    private static String num(double d) {
        return String.format(Locale.ROOT, "%.2f", d);
    }
}

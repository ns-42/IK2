package wf.handson;

import com.pockyl.handson_vanilla.client.hands.MotionConfig;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Properties;
import net.minecraft.Util;
import net.minecraft.client.Minecraft;
import net.minecraft.client.OptionInstance;
import net.minecraft.network.chat.Component;

/**
 * 12-30 (user: "I just want the cursor, not the arm ... make it invisible for the player while you're in the station",
 * "make that config work so that people can change it for themselves"): whether you see your own arms while you work at a
 * hands-on station. Only their picture on your own screen; the arms go on working, and what other players see of you is
 * made and sent elsewhere. A switch in Hands-On Vanilla's settings, kept in config/wf_handson.properties; "Your own hand"
 * there, when off, puts them away too. Counts at once.
 */
public final class OwnArms {
    private static final long EVERY = 3000L;
    private static boolean shown = false;
    private static long looked = -EVERY;
    private static long stamp = -1L;
    /** Hands On Extras draws the arm in place of the mouse pointer: it goes only once the pointer is known to be back */
    private static boolean pointer;

    private OwnArms() {
    }

    public static boolean hidden() {
        long now = Util.getMillis();
        if (now - looked >= EVERY) {
            looked = now;
            read();
        }
        return !shown || !ownHand();
    }

    /** asked by the place that would put the mouse pointer away */
    public static boolean keepsPointer() {
        pointer = true;
        return hidden();
    }

    /** for the arm that stands in for the pointer */
    public static boolean pointerInstead() {
        return pointer && hidden();
    }

    private static boolean ownHand() {
        try {
            return MotionConfig.ownHand();
        } catch (LinkageError e) {
            return true;
        }
    }

    public static OptionInstance<Boolean> option() {
        hidden();
        return OptionInstance.createBoolean("wf_handson.station_arm",
            OptionInstance.cachedConstantTooltip(Component.translatable("wf_handson.station_arm.hint")), shown, OwnArms::show);
    }

    private static void show(boolean to) {
        shown = to;
        write();
    }

    private static Path file() {
        return Minecraft.getInstance().gameDirectory.toPath().resolve("config").resolve("wf_handson.properties");
    }

    private static void write() {
        Path file = file();
        try {
            Files.write(file, List.of(
                "# WF Hands-On. In game: Hands-On Vanilla's settings (its config button in the mod list), \"Your arm at stations\".",
                "# own_arms: your own arms while you work at a hands-on station. hide: only the mouse pointer. show: the arms.",
                "#   Other players see your arms at work either way. A change made here counts within a few seconds.",
                "own_arms=" + (shown ? "show" : "hide")));
            stamp = Files.getLastModifiedTime(file).toMillis();
        } catch (Exception e) {
            WfHandson.LOG.warn("[wf_handson] could not write config/wf_handson.properties", e);
        }
    }

    private static void read() {
        Path file = file();
        try {
            if (!Files.exists(file)) write();
            long changed = Files.getLastModifiedTime(file).toMillis();
            if (changed == stamp) return;
            stamp = changed;
            Properties p = new Properties();
            try (Reader in = Files.newBufferedReader(file)) {
                p.load(in);
            }
            shown = "show".equalsIgnoreCase(p.getProperty("own_arms", "hide").trim());
        } catch (Exception e) {
            WfHandson.LOG.warn("[wf_handson] could not read config/wf_handson.properties", e);
        }
    }
}

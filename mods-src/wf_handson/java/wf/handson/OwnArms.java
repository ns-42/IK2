package wf.handson;

import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Properties;
import net.minecraft.Util;
import net.minecraft.client.Minecraft;

/**
 * 12-30 (user: "I just want the cursor, not the arm ... make it invisible for the player while you're in the station"):
 * whether you see your own arms while you work at a hands-on station. Only their picture on your own screen; the arms go
 * on working, and what other players see of you is made and sent elsewhere. config/wf_handson.properties, read again
 * within a few seconds of a change.
 */
public final class OwnArms {
    private static final long EVERY = 3000L;
    private static boolean hidden = true;
    private static long looked = -EVERY;
    private static long stamp = -1L;

    private OwnArms() {
    }

    public static boolean hidden() {
        long now = Util.getMillis();
        if (now - looked >= EVERY) {
            looked = now;
            read();
        }
        return hidden;
    }

    private static void read() {
        Path file = Minecraft.getInstance().gameDirectory.toPath().resolve("config").resolve("wf_handson.properties");
        try {
            if (!Files.exists(file)) {
                Files.write(file, List.of(
                    "# WF Hands-On. Changes count within a few seconds.",
                    "# own_arms: your own arms while you work at a hands-on station. hide: only the cursor. show: as Hands-On draws them.",
                    "#   Other players see your arms at work either way.",
                    "own_arms=hide"));
            }
            long changed = Files.getLastModifiedTime(file).toMillis();
            if (changed == stamp) return;
            stamp = changed;
            Properties p = new Properties();
            try (Reader in = Files.newBufferedReader(file)) {
                p.load(in);
            }
            hidden = !"show".equalsIgnoreCase(p.getProperty("own_arms", "hide").trim());
        } catch (Exception e) {
            WfHandson.LOG.warn("[wf_handson] could not read config/wf_handson.properties", e);
        }
    }
}

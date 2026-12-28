package wf.tweaks.perf;

import java.nio.file.Path;
import java.time.Duration;
import jdk.jfr.Recording;
import net.neoforged.fml.loading.FMLPaths;

/**
 * Test only: a Java Flight Recorder recording of who makes how much garbage (and where the processor time goes).
 * jfr=NAME in wf_perf.properties starts one, jfr=off stops it and writes logs/wf_NAME.jfr.
 * A name that starts with "old" records instead what stays in memory and who holds it.
 */
public final class WfJfr {
    private static Recording rec;
    private static String name;

    private WfJfr() {
    }

    public static synchronized void set(String wanted) {
        String clean = wanted.replaceAll("[^A-Za-z0-9_]", "");
        try {
            if (rec != null) {
                Path f = FMLPaths.GAMEDIR.get().resolve("logs").resolve("wf_" + name + ".jfr");
                rec.stop();
                rec.dump(f);
                rec.close();
                rec = null;
                WfPerf.write("jfr: wrote " + f.getFileName());
            }
            if (clean.isEmpty() || clean.equalsIgnoreCase("off")) {
                return;
            }
            Recording r = new Recording();
            if (clean.startsWith("old")) {
                // what stays in memory: a sample of long-lived objects, where they were made and what holds them
                r.enable("jdk.OldObjectSample").withStackTrace().with("cutoff", "180 s");
            } else {
                r.enable("jdk.ObjectAllocationSample").with("throttle", "1000/s").withStackTrace();
                r.enable("jdk.ThreadAllocationStatistics").withPeriod(Duration.ofSeconds(10));
                r.enable("jdk.ExecutionSample").withPeriod(Duration.ofMillis(20));
                r.enable("jdk.GarbageCollection");
                r.enable("jdk.ZAllocationStall").withStackTrace();
            }
            r.setMaxSize(350L << 20);
            r.start();
            rec = r;
            name = clean;
            WfPerf.write("jfr: recording " + clean);
        } catch (Throwable t) {
            rec = null;
            WfPerf.write("jfr: failed " + t);
        }
    }
}

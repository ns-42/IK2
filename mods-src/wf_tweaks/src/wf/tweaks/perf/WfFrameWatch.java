package wf.tweaks.perf;

import java.io.IOException;
import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import net.neoforged.fml.loading.FMLPaths;

/**
 * Finds out what a slow frame was doing. While a frame has been running for longer than 22 ms a second thread notes
 * where the render thread is, every few milliseconds. When the frame ends the notes go to logs/wf_frames.log.
 * Nothing is noted for normal frames, so it costs nothing in smooth play. Switch: frames=true in wf_perf.properties.
 */
public final class WfFrameWatch {
    private static final long START = 22_000_000L;
    /** frames longer than this many nanoseconds are written out; frameMs in wf_perf.properties (default 25, least 8) */
    public static volatile long limit = 25_000_000L;
    private static final Object LOCK = new Object();
    private static volatile long frameStart;
    private static volatile Thread render;
    private static Thread watcher;
    private static List<Object[]> notes = new ArrayList<>();
    private static long written;
    private static long gcCount = -1;
    private static long gcTime;

    private WfFrameWatch() {
    }

    /** Called by the render thread at the start of every frame; d is how long the frame before took. */
    public static void frame(long now, long d) {
        if (!WfPerf.frames) {
            frameStart = 0;
            return;
        }
        if (watcher == null) {
            render = Thread.currentThread();
            watcher = new Thread(WfFrameWatch::watch, "wf-frame-watch");
            watcher.setDaemon(true);
            watcher.setPriority(Thread.MAX_PRIORITY);
            watcher.start();
        }
        List<Object[]> mine = null;
        synchronized (LOCK) {
            if (!notes.isEmpty()) {
                mine = notes;
                notes = new ArrayList<>();
            }
            frameStart = now;
        }
        if (mine != null && d > limit) {
            flush(d, mine);
        }
    }

    public static void stop() {
        frameStart = 0;
    }

    private static void watch() {
        while (true) {
            try {
                Thread.sleep(3);
                long fs = frameStart;
                Thread r = render;
                if (fs == 0 || r == null || !WfPerf.frames) {
                    Thread.sleep(50);
                    continue;
                }
                long age = System.nanoTime() - fs;
                if (age < Math.min(START, limit / 2)) {
                    continue;
                }
                int have;
                synchronized (LOCK) {
                    have = notes.size();
                }
                if (have >= 400) {
                    Thread.sleep(200);
                    continue;
                }
                StackTraceElement[] st = r.getStackTrace();
                synchronized (LOCK) {
                    if (frameStart == fs) {
                        notes.add(new Object[] {age, st});
                    }
                }
                if (have >= 40) {
                    Thread.sleep(have >= 120 ? 100 : 20);
                }
            } catch (InterruptedException e) {
                return;
            } catch (Throwable t) {
                // keep watching
            }
        }
    }

    private static void flush(long d, List<Object[]> mine) {
        if (written > 40_000_000L) {
            return;
        }
        long c = 0;
        long t = 0;
        for (GarbageCollectorMXBean b : ManagementFactory.getGarbageCollectorMXBeans()) {
            c += Math.max(0, b.getCollectionCount());
            t += Math.max(0, b.getCollectionTime());
        }
        Runtime rt = Runtime.getRuntime();
        StringBuilder sb = new StringBuilder(4096);
        sb.append("F ").append(LocalTime.now()).append(' ').append(WfPerf.ms(d)).append(" ms notes=").append(mine.size())
            .append(" gc=").append(gcCount < 0 ? 0 : c - gcCount).append('/').append(gcCount < 0 ? 0 : t - gcTime).append("ms heap=")
            .append((rt.totalMemory() - rt.freeMemory()) >> 20).append("MB\n");
        gcCount = c;
        gcTime = t;
        for (Object[] n : mine) {
            sb.append("S +").append(WfPerf.ms((Long) n[0])).append('\n');
            StackTraceElement[] st = (StackTraceElement[]) n[1];
            for (int i = 0; i < st.length && i < 70; i++) {
                sb.append(' ').append(st[i].getClassName()).append('.').append(st[i].getMethodName()).append('\n');
            }
        }
        try {
            Path f = FMLPaths.GAMEDIR.get().resolve("logs").resolve("wf_frames.log");
            Files.writeString(f, sb, StandardOpenOption.CREATE, written == 0 ? StandardOpenOption.TRUNCATE_EXISTING : StandardOpenOption.APPEND);
            written += sb.length();
        } catch (IOException e) {
            written = Long.MAX_VALUE / 2;
        }
    }
}

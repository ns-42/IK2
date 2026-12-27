package wf.tweaks.perf;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Which threads make the garbage: megabytes allocated per second, by thread, for the log line every ten seconds. */
public final class WfAlloc {
    private static final Map<Long, Long> LAST = new HashMap<>();
    private static long lastTime;
    private static boolean broken;

    private WfAlloc() {
    }

    public static synchronized void log() {
        long now = System.nanoTime();
        if (broken || (lastTime != 0 && now - lastTime < 9_000_000_000L)) {
            return;
        }
        try {
            com.sun.management.ThreadMXBean mx = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();
            long[] ids = mx.getAllThreadIds();
            long[] bytes = mx.getThreadAllocatedBytes(ids);
            ThreadInfo[] info = mx.getThreadInfo(ids);
            Map<String, Long> by = new HashMap<>();
            long total = 0;
            Map<Long, Long> seen = new HashMap<>();
            for (int i = 0; i < ids.length; i++) {
                if (bytes[i] < 0 || info[i] == null) {
                    continue;
                }
                seen.put(ids[i], bytes[i]);
                Long before = LAST.get(ids[i]);
                long d = bytes[i] - (before == null ? 0 : before);
                if (lastTime == 0 || d <= 0) {
                    continue;
                }
                String n = info[i].getThreadName().replaceAll("[-#\\[\\] 0-9]+$", "").replaceAll("\\[[^\\]]*\\]", "").trim();
                by.merge(n, d, Long::sum);
                total += d;
            }
            LAST.clear();
            LAST.putAll(seen);
            if (lastTime != 0) {
                double secs = (now - lastTime) / 1e9;
                List<Map.Entry<String, Long>> top = new ArrayList<>(by.entrySet());
                top.sort((a, b) -> Long.compare(b.getValue(), a.getValue()));
                StringBuilder sb = new StringBuilder(String.format(Locale.ROOT, "alloc: %.0f MB/s |", total / 1048576.0 / secs));
                for (int i = 0; i < top.size() && i < 9; i++) {
                    sb.append(String.format(Locale.ROOT, " %s %.0f,", top.get(i).getKey(), top.get(i).getValue() / 1048576.0 / secs));
                }
                WfPerf.write(sb.toString());
            }
            lastTime = now;
        } catch (Throwable t) {
            broken = true;
        }
    }
}

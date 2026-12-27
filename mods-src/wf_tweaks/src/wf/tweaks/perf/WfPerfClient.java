package wf.tweaks.perf;

import java.util.Arrays;
import java.util.Locale;
import net.minecraft.client.Minecraft;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.RenderFrameEvent;

/** Frame times: average, the slowest 1 %, and how many frames were long enough to be felt. */
@EventBusSubscriber(modid = "wf_tweaks", value = Dist.CLIENT)
public final class WfPerfClient {
    private static final long[] FRAMES = new long[16384];
    private static int n;
    private static long last;
    private static long since;

    private WfPerfClient() {
    }

    @SubscribeEvent
    public static void frame(RenderFrameEvent.Pre e) {
        WfPerf.refresh();
        if (!WfPerf.log || Minecraft.getInstance().level == null) {
            last = 0;
            n = 0;
            WfFrameWatch.stop();
            return;
        }
        long now = System.nanoTime();
        if (last == 0) {
            last = now;
            since = now;
            return;
        }
        long d = now - last;
        last = now;
        WfFrameWatch.frame(now, d);
        if (n < FRAMES.length) {
            FRAMES[n++] = d;
        }
        if (d > 100_000_000L) {
            WfPerf.write("CLIENT long frame " + WfPerf.ms(d) + " ms");
        }
        if (now - since >= 10_000_000_000L && n > 0) {
            long[] f = Arrays.copyOf(FRAMES, n);
            Arrays.sort(f);
            long sum = 0;
            int a = 0;
            int b = 0;
            for (long v : f) {
                sum += v;
                if (v > 25_000_000L) {
                    a++;
                }
                if (v > 50_000_000L) {
                    b++;
                }
            }
            int worst = Math.max(1, n / 100);
            long ws = 0;
            for (int i = n - worst; i < n; i++) {
                ws += f[i];
            }
            WfPerf.write(String.format(Locale.ROOT, "client: fps %.0f 1%%low %.0f median %s ms max %s ms | over 25 ms: %d, over 50 ms: %d of %d",
                n * 1e9 / sum, worst * 1e9 / ws, WfPerf.ms(f[n / 2]), WfPerf.ms(f[n - 1]), a, b, n));
            n = 0;
            since = now;
            WfAlloc.log();
        }
    }
}

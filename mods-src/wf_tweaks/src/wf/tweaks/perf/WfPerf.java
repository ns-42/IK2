package wf.tweaks.perf;

import java.io.IOException;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Properties;
import net.neoforged.fml.loading.FMLPaths;

/**
 * Switches and measuring for the speed fixes. config/wf_perf.properties is read again every few seconds, so a fix can
 * be turned off and on while the game runs to compare. log=true writes one line every ten seconds to logs/wf_perf.log.
 */
public final class WfPerf {
    public static volatile boolean log = false;
    public static volatile boolean biomeCache = true;
    public static volatile boolean landEdge = true;
    /** Test only: every 32nd remembered lookup is worked out again and compared. */
    public static volatile boolean verify = false;
    /** Test only: notes what slow frames were doing, to logs/wf_frames.log. */
    public static volatile boolean frames = false;
    /** Drops KubeJS's method lists of item and block classes once a minute (they are rebuilt when needed). */
    public static volatile boolean rhinoTrim = true;
    /**
     * catwalks in wf_perf.properties: how catwalk blocks are drawn (wf.tweaks.look.WfCatwalks, client).
     * 1 translucent (default), 2 cutout without mipmaps, 0 as the mods ship them. Takes effect for chunks built afterwards.
     */
    public static volatile int catwalkMode = 1;
    /**
     * aetherFall in wf_perf.properties (wf.tweaks.aetherfall.WfAetherFall): 2 guard (default: the fall out of the Aether is
     * counted from the sky of the world below, and fall damage at the height of arrival is refused), 1 log (record only),
     * 0 off.
     */
    public static volatile int aetherFall = 2;
    /**
     * Ice and Fire's humanoid Dread mobs (wf.tweaks.dread). dreadAnim: the thrall is drawn on the vanilla skeleton model, so
     * the resource pack's skeleton animation moves it (read when the game builds its mob renderers: at start and at a
     * resource reload). dreadRagdoll: thrall, knight, lich and ghoul get Ragdollified's humanoid ragdoll. dread=off turns
     * both off.
     */
    public static volatile boolean dreadAnim = true;
    public static volatile boolean dreadRagdoll = true;
    /** Ice and Fire Butchery takes carcasses and trophy heads from models no resource pack has rebuilt; counts from the next start */
    public static volatile boolean plainTrophies = true;
    /**
     * Corrections to Ragdollified's measured ragdolls (wf.tweaks.ragfix). ragGiraffe: a four-legged model whose front legs
     * are called arms is not taken for a human. ragScale: the renderer's scale method is found by name. ragRemeasure: a
     * measured body is measured again at death, after the model was posed for that mob.
     */
    public static volatile boolean ragGiraffe = true;
    public static volatile boolean ragScale = true;
    public static volatile boolean ragRemeasure = true;
    /** bodies for mobs without a ready-made one are cut by wf.tweaks.ragfix.client.WfBody; counts for bodies made afterwards */
    public static volatile boolean ragBody = true;
    /** ragdolls for models of the Citadel family (Alex's Mobs, Ice and Fire); counts from the next resource reload */
    public static volatile boolean ragCitadel = true;
    /** player corpses (Ragdollified Player Corpse): put down in time, and hit ones keep the MCA look; wf.tweaks.mixin.ragfix */
    public static volatile boolean ragCorpse = true;
    private static volatile long nextTrim;
    private static String histo;
    private static String jfr;
    private static String leaks;
    private static String heapwho;
    private static String entities;

    private static volatile long nextRead;
    private static volatile long stamp = Long.MIN_VALUE;

    private WfPerf() {
    }

    /** Cheap; called from the tick and frame events. */
    public static void refresh() {
        long now = System.nanoTime();
        if (nextRead != 0 && now - nextRead < 0) {
            return;
        }
        nextRead = now + 5_000_000_000L;
        try {
            wf.tweaks.leaks.WfLeaks.watch();
        } catch (Throwable t) {
            // test help only
        }
        if (rhinoTrim && (nextTrim == 0 || now - nextTrim >= 0)) {
            nextTrim = now + 60_000_000_000L;
            try {
                int n = WfRhino.trim();
                if (n > 0) {
                    write("kubejs: dropped the method lists of " + n + " item and block classes");
                }
            } catch (Throwable t) {
                rhinoTrim = false;
            }
        }
        try {
            Path f = FMLPaths.CONFIGDIR.get().resolve("wf_perf.properties");
            if (!Files.exists(f)) {
                if (stamp == Long.MIN_VALUE) {
                    stamp = 0;
                    Files.writeString(f, "# WarFactions speed fixes. Read again every 5 seconds.\n"
                        + "# biomeCache: remember biome lookups while land is made (same land, less work)\n"
                        + "biomeCache=true\n"
                        + "# landEdge: a player waits at the edge of land that is not made yet, instead of the whole server\n"
                        + "landEdge=true\n"
                        + "# log: write numbers to logs/wf_perf.log every 10 seconds\n"
                        + "log=false\n");
                }
                return;
            }
            long m = Files.getLastModifiedTime(f).toMillis();
            if (m == stamp) {
                return;
            }
            stamp = m;
            Properties p = new Properties();
            try (Reader r = Files.newBufferedReader(f, StandardCharsets.UTF_8)) {
                p.load(r);
            }
            biomeCache = !"false".equalsIgnoreCase(p.getProperty("biomeCache", "true").trim());
            landEdge = !"false".equalsIgnoreCase(p.getProperty("landEdge", "true").trim());
            verify = "true".equalsIgnoreCase(p.getProperty("verify", "false").trim());
            log = "true".equalsIgnoreCase(p.getProperty("log", "false").trim());
            frames = "true".equalsIgnoreCase(p.getProperty("frames", "false").trim());
            try {
                WfFrameWatch.limit = Math.max(8, Integer.parseInt(p.getProperty("frameMs", "25").trim())) * 1_000_000L;
            } catch (NumberFormatException e) {
                WfFrameWatch.limit = 25_000_000L;
            }
            rhinoTrim = !"false".equalsIgnoreCase(p.getProperty("rhinoTrim", "true").trim());
            String cw = p.getProperty("catwalks", "translucent").trim();
            catwalkMode = "off".equalsIgnoreCase(cw) ? 0 : "cutout".equalsIgnoreCase(cw) ? 2 : 1;
            boolean dreadAll = !"off".equalsIgnoreCase(p.getProperty("dread", "on").trim());
            dreadAnim = dreadAll && !"off".equalsIgnoreCase(p.getProperty("dreadAnim", "on").trim());
            plainTrophies = !"off".equalsIgnoreCase(p.getProperty("plainTrophies", "on").trim());
            dreadRagdoll = dreadAll && !"off".equalsIgnoreCase(p.getProperty("dreadRagdoll", "on").trim());
            ragGiraffe = !"off".equalsIgnoreCase(p.getProperty("ragGiraffe", "on").trim());
            ragScale = !"off".equalsIgnoreCase(p.getProperty("ragScale", "on").trim());
            ragRemeasure = !"off".equalsIgnoreCase(p.getProperty("ragRemeasure", "on").trim());
            ragCorpse = !"off".equalsIgnoreCase(p.getProperty("ragCorpse", "on").trim());
            ragCitadel = !"off".equalsIgnoreCase(p.getProperty("ragCitadel", "on").trim());
            ragBody = !"off".equalsIgnoreCase(p.getProperty("ragBody", "on").trim());
            String af = p.getProperty("aetherFall", "guard").trim();
            aetherFall = "off".equalsIgnoreCase(af) ? 0 : "log".equalsIgnoreCase(af) ? 1 : 2;
            String h = p.getProperty("histo", "").trim();
            if (histo != null && !h.isEmpty() && !h.equals(histo)) {
                WfHisto.dump(h);
            }
            histo = h;
            String hw = p.getProperty("heapwho", "").trim();
            if (heapwho != null && !hw.isEmpty() && !hw.equals(heapwho)) {
                wf.tweaks.leaks.WfHeapWho.run(hw);
            }
            heapwho = hw;
            String en = p.getProperty("entities", "").trim();
            if (entities != null && !en.isEmpty() && !en.equals(entities)) {
                WfEntities.dump(en);
            }
            entities = en;
            String lk = p.getProperty("leaks", "").trim();
            if (leaks != null && !lk.isEmpty() && !lk.equals(leaks)) {
                wf.tweaks.leaks.WfLeakFinder.run(lk);
            }
            leaks = lk;
            String j = p.getProperty("jfr", "").trim();
            if (jfr != null && !j.equals(jfr)) {
                try {
                    WfJfr.set(j);
                } catch (Throwable t) {
                    write("jfr: not available " + t);
                }
            }
            jfr = j;
            write("settings: biomeCache=" + biomeCache + " landEdge=" + landEdge + " log=" + log + " verify=" + verify);
        } catch (Exception e) {
            // keep the last settings
        }
    }

    public static void write(String line) {
        if (!log) {
            return;
        }
        try {
            Files.writeString(FMLPaths.GAMEDIR.get().resolve("logs").resolve("wf_perf.log"),
                LocalTime.now().truncatedTo(ChronoUnit.SECONDS) + " " + line + "\n",
                StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException e) {
            log = false;
        }
    }

    /** Names the caller that made the server wait for a chunk: the first frames outside Minecraft's own chunk code. */
    public static void waited(long nanos) {
        StringBuilder b = new StringBuilder("SERVER waited ").append(ms(nanos)).append(" ms for a chunk:");
        int n = 0;
        for (StackTraceElement e : new Throwable().getStackTrace()) {
            String c = e.getClassName();
            if (c.startsWith("wf.tweaks.perf") || c.startsWith("com.llamalad7") || c.contains("ServerChunkCache") || c.contains("BlockableEventLoop")) {
                continue;
            }
            b.append(n == 0 ? " " : " < ").append(c.substring(c.lastIndexOf('.') + 1)).append('.').append(e.getMethodName());
            if (++n >= 60) {
                break;
            }
        }
        write(b.toString());
    }

    public static String ms(long nanos) {
        return String.format(Locale.ROOT, "%.1f", nanos / 1e6);
    }
}

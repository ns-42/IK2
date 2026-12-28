package wf.tweaks.leaks;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Test tool, runs as a program of its own (started by {@link WfHeapWho}): reads a heap dump file and answers
 * "what holds these objects?" — it walks backwards from every object of the named classes, one step per pass over
 * the file, until it reaches a root (a static field, a thread's stack, a native reference), and writes the chains.
 * Unlike the in-game finder it sees thread stacks and native references. Uses no Minecraft classes.
 */
public final class WfHprof {
    private static final int BUF = 16 << 20;
    private static byte[] buf = new byte[BUF];
    private static int pos;
    private static int lim;
    private static FileInputStream in;
    private static long filePos;

    private static final Map<Long, String> strings = new HashMap<>();
    private static final Map<Long, Long> classNameId = new HashMap<>();
    private static final Map<Long, Cls> classes = new HashMap<>();
    private static final LongMap frameRoots = new LongMap(1 << 16);     // object -> thread serial << 32 | frame
    private static final LongMap jniRoots = new LongMap(1 << 16);
    private static final LongMap otherRoots = new LongMap(1 << 16);     // object -> kind
    private static final Map<Integer, long[]> threads = new HashMap<>(); // serial -> {thread object, trace serial}
    private static final Map<Integer, long[]> traces = new HashMap<>();  // trace serial -> frame ids
    private static final Map<Long, String> frames = new HashMap<>();     // frame id -> Class.method
    private static final Map<Integer, Long> classBySerial = new HashMap<>();

    private static final class Cls {
        long id;
        long superId;
        byte[] types = new byte[0];
        long[] names = new long[0];
        long[] staticIds = new long[0];
        long[] staticNames = new long[0];
        int[] refOff;       // byte offsets of the object fields in an instance, whole class chain
        long[] refName;
        int size = -1;
    }

    /** Open-addressing long -> long map with two extra values per key (class of the object, name of the field). */
    private static final class LongMap {
        long[] keys;
        long[] vals;
        long[] cls;
        long[] fld;
        int size;

        LongMap(int cap) {
            keys = new long[cap];
            vals = new long[cap];
            cls = new long[cap];
            fld = new long[cap];
        }

        int find(long k) {
            int m = keys.length - 1;
            int i = (int) ((k * 0x9E3779B97F4A7C15L) >>> 40) & m;
            while (keys[i] != 0 && keys[i] != k) {
                i = (i + 1) & m;
            }
            return i;
        }

        boolean has(long k) {
            return k != 0 && keys[find(k)] == k;
        }

        long get(long k) {
            int i = find(k);
            return keys[i] == k ? vals[i] : 0;
        }

        boolean put(long k, long v, long c, long f) {
            if (size * 2 >= keys.length) {
                grow();
            }
            int i = find(k);
            if (keys[i] == k) {
                return false;
            }
            keys[i] = k;
            vals[i] = v;
            cls[i] = c;
            fld[i] = f;
            size++;
            return true;
        }

        void grow() {
            long[] ok = keys;
            long[] ov = vals;
            long[] oc = cls;
            long[] of = fld;
            keys = new long[ok.length * 2];
            vals = new long[ok.length * 2];
            cls = new long[ok.length * 2];
            fld = new long[ok.length * 2];
            size = 0;
            for (int j = 0; j < ok.length; j++) {
                if (ok[j] != 0) {
                    int i = find(ok[j]);
                    keys[i] = ok[j];
                    vals[i] = ov[j];
                    cls[i] = oc[j];
                    fld[i] = of[j];
                    size++;
                }
            }
        }
    }

    private static void open(String file) throws IOException {
        in = new FileInputStream(file);
        pos = 0;
        lim = 0;
        filePos = 0;
    }

    private static boolean need(int n) throws IOException {
        if (lim - pos >= n) {
            return true;
        }
        if (n > buf.length) {
            buf = java.util.Arrays.copyOf(buf, Math.max(n, buf.length * 2));
        }
        System.arraycopy(buf, pos, buf, 0, lim - pos);
        lim -= pos;
        pos = 0;
        while (lim < n) {
            int r = in.read(buf, lim, buf.length - lim);
            if (r < 0) {
                return false;
            }
            lim += r;
        }
        return true;
    }

    private static int u1() throws IOException {
        need(1);
        filePos++;
        return buf[pos++] & 0xFF;
    }

    private static int u2() throws IOException {
        need(2);
        filePos += 2;
        int v = (buf[pos] & 0xFF) << 8 | (buf[pos + 1] & 0xFF);
        pos += 2;
        return v;
    }

    private static int u4() throws IOException {
        need(4);
        filePos += 4;
        int v = (buf[pos] & 0xFF) << 24 | (buf[pos + 1] & 0xFF) << 16 | (buf[pos + 2] & 0xFF) << 8 | (buf[pos + 3] & 0xFF);
        pos += 4;
        return v;
    }

    private static long u8() throws IOException {
        need(8);
        filePos += 8;
        long v = at8(pos);
        pos += 8;
        return v;
    }

    private static long at8(int p) {
        return (buf[p] & 0xFFL) << 56 | (buf[p + 1] & 0xFFL) << 48 | (buf[p + 2] & 0xFFL) << 40 | (buf[p + 3] & 0xFFL) << 32
            | (buf[p + 4] & 0xFFL) << 24 | (buf[p + 5] & 0xFFL) << 16 | (buf[p + 6] & 0xFFL) << 8 | (buf[p + 7] & 0xFFL);
    }

    private static void skip(long n) throws IOException {
        filePos += n;
        int have = lim - pos;
        if (n <= have) {
            pos += (int) n;
            return;
        }
        n -= have;
        pos = 0;
        lim = 0;
        while (n > 0) {
            long s = in.skip(n);
            if (s <= 0) {
                if (in.read() < 0) {
                    throw new IOException("file ends early");
                }
                s = 1;
            }
            n -= s;
        }
    }

    private static int width(int type) {
        switch (type) {
            case 2: return 8;
            case 4: case 8: return 1;
            case 5: case 9: return 2;
            case 6: case 10: return 4;
            case 7: case 11: return 8;
            default: throw new IllegalStateException("field type " + type);
        }
    }

    private static void layout(Cls c) {
        if (c.refOff != null) {
            return;
        }
        List<Integer> offs = new ArrayList<>();
        List<Long> names = new ArrayList<>();
        int off = 0;
        for (Cls k = c; k != null; k = classes.get(k.superId)) {
            for (int i = 0; i < k.types.length; i++) {
                if (k.types[i] == 2) {
                    offs.add(off);
                    names.add(k.names[i]);
                }
                off += width(k.types[i]);
            }
        }
        c.refOff = new int[offs.size()];
        c.refName = new long[offs.size()];
        for (int i = 0; i < c.refOff.length; i++) {
            c.refOff[i] = offs.get(i);
            c.refName[i] = names.get(i);
        }
        c.size = off;
    }

    private static String className(long classId) {
        Long n = classNameId.get(classId);
        String s = n == null ? null : strings.get(n);
        return s == null ? "class@" + Long.toHexString(classId) : s.replace('/', '.');
    }

    private static boolean isA(long classId, java.util.Set<Long> wanted) {
        for (Cls k = classes.get(classId); k != null; k = classes.get(k.superId)) {
            if (wanted.contains(k.id)) {
                return true;
            }
        }
        return false;
    }

    public static void main(String[] args) throws Exception {
        file = args[0];
        Path out = Path.of(args[1]);
        String[] wantedNames = args[2].split(",");
        int maxPasses = args.length > 3 ? Integer.parseInt(args[3]) : 30;
        long t0 = System.currentTimeMillis();
        Thread guard = new Thread(() -> {
            try {
                Thread.sleep(15 * 60_000L);
            } catch (InterruptedException e) {
                return;
            }
            // never run on for ever: give up, remove the dump, end
            try {
                if (in != null) {
                    in.close();
                }
                Files.deleteIfExists(Path.of(file));
                Files.writeString(out, "\ngave up after 15 minutes; heap dump file deleted\n", java.nio.file.StandardOpenOption.APPEND);
            } catch (Throwable t) {
                // ending anyway
            }
            Runtime.getRuntime().halt(3);
        }, "give-up");
        guard.setDaemon(true);
        guard.start();
        try (PrintWriter w = new PrintWriter(Files.newBufferedWriter(out, StandardCharsets.UTF_8), true)) {
            try {
                run(w, wantedNames, maxPasses, t0);
            } catch (Throwable t) {
                w.println("FAILED: " + t);
                for (StackTraceElement s : t.getStackTrace()) {
                    w.println("   at " + s);
                }
            } finally {
                try {
                    if (in != null) {
                        in.close();
                    }
                    if (!"true".equals(System.getProperty("wf.keepDump"))) {
                        Files.deleteIfExists(Path.of(file));
                        w.println("heap dump file deleted");
                    }
                } catch (Throwable t) {
                    w.println("heap dump file could not be deleted: " + t);
                }
                w.println("done after " + (System.currentTimeMillis() - t0) / 1000 + " s");
            }
        }
    }

    private static String file;
    private static long threadClass;
    private static long stringClass;
    private static final java.util.Set<Long> wanted = new java.util.HashSet<>();
    private static final LongMap targets = new LongMap(1 << 10);
    private static final Map<Long, Long> nameStringOfThread = new HashMap<>();   // String object -> thread object
    private static final Map<Long, Long> valueOfThread = new HashMap<>();        // byte[] -> thread object
    private static final Map<Long, String> threadNames = new HashMap<>();
    private static final List<long[]> staticHits = new ArrayList<>();
    private static LongMap[] frontier;   // one walk per object asked for, all done in the same passes
    private static LongMap[] seen;
    private static LongMap[] next;
    private static int walks;

    private static void run(PrintWriter w, String[] wantedNames, int maxPasses, long t0) throws IOException {
        w.println("heap dump " + file + ", " + (Files.size(Path.of(file)) >> 20) + " MB; looking for what holds: " + String.join(", ", wantedNames));
        scan(0);
        for (Map.Entry<Long, Long> e : classNameId.entrySet()) {
            String n = strings.get(e.getValue());
            if ("java/lang/Thread".equals(n)) {
                threadClass = e.getKey();
            } else if ("java/lang/String".equals(n)) {
                stringClass = e.getKey();
            }
            for (String want : wantedNames) {
                if (want.replace('.', '/').equals(n)) {
                    wanted.add(e.getKey());
                }
            }
        }
        w.println("pass 0: " + strings.size() + " names, " + classes.size() + " classes, roots: " + frameRoots.size + " on thread stacks, "
            + jniRoots.size + " native, " + otherRoots.size + " other  (" + (System.currentTimeMillis() - t0) / 1000 + " s)");
        scan(1);
        // -Dwf.only=602,904 walks just the objects with these tickCounts
        java.util.Set<Long> only = new java.util.HashSet<>();
        for (String o : System.getProperty("wf.only", "").split(",")) {
            if (!o.isBlank()) {
                only.add(Long.parseLong(o.trim()));
            }
        }
        if (!only.isEmpty()) {
            for (int i = 0; i < targets.keys.length; i++) {
                if (targets.keys[i] != 0 && !only.contains(targets.vals[i])) {
                    w.println("   not walked: @" + Long.toHexString(targets.keys[i]) + " tickCount=" + targets.vals[i]);
                    targets.vals[i] = Long.MIN_VALUE;
                }
            }
        }
        int wantedCount = 0;
        for (int i = 0; i < targets.keys.length; i++) {
            if (targets.keys[i] != 0 && targets.vals[i] != Long.MIN_VALUE) {
                wantedCount++;
            }
        }
        walks = Math.min(wantedCount, 6);
        seen = new LongMap[walks];
        frontier = new LongMap[walks];
        next = new LongMap[walks];
        String[] label = new String[walks];
        int t = 0;
        for (int i = 0; i < targets.keys.length; i++) {
            if (targets.keys[i] != 0 && targets.vals[i] != Long.MIN_VALUE) {
                w.println("   target " + (t < walks ? "#" + (t + 1) : "(not walked)") + " @" + Long.toHexString(targets.keys[i]) + " "
                    + className(targets.cls[i]) + "  tickCount=" + targets.vals[i]);
                if (t < walks) {
                    label[t] = "#" + (t + 1) + " (tickCount " + targets.vals[i] + ")";
                    seen[t] = new LongMap(1 << 16);
                    frontier[t] = new LongMap(1 << 10);
                    seen[t].put(targets.keys[i], 0, targets.cls[i], 0);
                    frontier[t].put(targets.keys[i], 0, targets.cls[i], 0);
                    t++;
                }
            }
        }
        w.println("pass 1: " + targets.size + " objects asked for, " + nameStringOfThread.size() + " threads  (" + (System.currentTimeMillis() - t0) / 1000 + " s)");
        List<long[]> hits = new ArrayList<>();   // {kind, object, thread serial, frame, class, field name, walk}
        Map<String, String> found = new LinkedHashMap<>();
        Map<String, int[]> count = new LinkedHashMap<>();
        int printed = 0;
        for (int pass = 2; pass < maxPasses + 2; pass++) {
            long looked = 0;
            long all = 0;
            for (int k = 0; k < walks; k++) {
                looked += frontier[k].size;
                for (int i = 0; i < frontier[k].keys.length; i++) {
                    long o = frontier[k].keys[i];
                    if (o == 0) {
                        continue;
                    }
                    if (frameRoots.has(o)) {
                        long v = frameRoots.get(o);
                        hits.add(new long[] {1, o, v >>> 32, (int) v, 0, 0, k});
                    }
                    if (jniRoots.has(o)) {
                        hits.add(new long[] {2, o, 0, 0, 0, 0, k});
                    }
                    if (otherRoots.has(o)) {
                        hits.add(new long[] {10 + otherRoots.get(o), o, 0, 0, 0, 0, k});
                    }
                }
                next[k] = new LongMap(1 << 12);
            }
            if (looked == 0) {
                w.println("nothing more points at the objects asked for: every holder has been walked");
                break;
            }
            staticHits.clear();
            scan(pass);
            for (long[] sh : staticHits) {
                hits.add(new long[] {3, sh[2], 0, 0, sh[0], sh[1], sh[3]});
            }
            long fresh = 0;
            for (int k = 0; k < walks; k++) {
                fresh += next[k].size;
                all += seen[k].size;
                frontier[k] = next[k];
            }
            w.println("pass " + pass + ": looked for holders of " + looked + " objects, found " + fresh + " new, " + all + " in all, "
                + hits.size() + " root hits so far  (" + (System.currentTimeMillis() - t0) / 1000 + " s)");
            printed = report(w, hits, printed, label, pass, found, count);
            if (all > 9_000_000 || fresh > 3_000_000) {
                w.println("stopping: the walk has reached the objects that everything hangs on");
                break;
            }
        }
        w.println();
        w.println("how many objects of each root lead to a target:");
        for (Map.Entry<String, int[]> e : count.entrySet()) {
            w.println("   " + e.getValue()[0] + "x  " + e.getKey());
        }
        if (walks == 0) {
            return;
        }
        // second part: weak references that point into what was walked for target #1. They do not hold it, but code that
        // asks them (get, iterating a weak map) while the collector is marking keeps the object alive for that round.
        closure = seen[0];
        weak = new LongMap(1 << 12);
        scan(-1);
        Map<String, int[]> byKind = new HashMap<>();
        for (int i = 0; i < weak.keys.length; i++) {
            if (weak.keys[i] != 0) {
                int j = closure.find(weak.vals[i]);
                String k = className(weak.cls[i]) + "  ->  " + (closure.keys[j] == weak.vals[i] ? className(closure.cls[j]) : "?");
                byKind.computeIfAbsent(k, x -> new int[1])[0]++;
            }
        }
        w.println();
        w.println("WEAK references that point at target #1 or at something that leads to it: " + weak.size
            + "  (" + (System.currentTimeMillis() - t0) / 1000 + " s)");
        List<Map.Entry<String, int[]>> kinds = new ArrayList<>(byKind.entrySet());
        kinds.sort((x, y) -> y.getValue()[0] - x.getValue()[0]);
        for (int i = 0; i < Math.min(60, kinds.size()); i++) {
            w.println("   " + kinds.get(i).getValue()[0] + "x  " + kinds.get(i).getKey());
        }
        if (weak.size == 0) {
            return;
        }
        w.println();
        w.println("who owns those weak references, from OUTSIDE the old world (one walk per kind; holders that are part of the");
        w.println("old world are not followed, so what is listed here is what live code can still reach and ask):");
        int nk = Math.min(14, kinds.size());
        Map<String, Integer> kindIndex = new HashMap<>();
        String[] wl = new String[nk];
        walks = nk;
        seen = new LongMap[nk];
        frontier = new LongMap[nk];
        next = new LongMap[nk];
        for (int k = 0; k < nk; k++) {
            kindIndex.put(kinds.get(k).getKey(), k);
            wl[k] = "a WEAK reference of the kind  " + kinds.get(k).getKey();
            seen[k] = new LongMap(1 << 12);
            frontier[k] = new LongMap(1 << 12);
        }
        for (int i2 = 0; i2 < weak.keys.length; i2++) {
            if (weak.keys[i2] != 0) {
                int j2 = closure.find(weak.vals[i2]);
                Integer k = kindIndex.get(className(weak.cls[i2]) + "  ->  " + (closure.keys[j2] == weak.vals[i2] ? className(closure.cls[j2]) : "?"));
                if (k != null) {
                    seen[k].put(weak.keys[i2], 0, weak.cls[i2], 0);
                    frontier[k].put(weak.keys[i2], 0, weak.cls[i2], 0);
                }
            }
        }
        skipIsland = closure;
        hits.clear();
        found.clear();
        count.clear();
        printed = 0;
        boolean[] owned = new boolean[nk];
        for (int pass = 4; pass < 30; pass++) {
            long looked = 0;
            for (int k = 0; k < nk; k++) {
                looked += frontier[k].size;
                for (int i2 = 0; i2 < frontier[k].keys.length; i2++) {
                    long o = frontier[k].keys[i2];
                    if (o == 0) {
                        continue;
                    }
                    if (frameRoots.has(o)) {
                        long v = frameRoots.get(o);
                        hits.add(new long[] {1, o, v >>> 32, (int) v, 0, 0, k});
                    }
                    if (jniRoots.has(o)) {
                        hits.add(new long[] {2, o, 0, 0, 0, 0, k});
                    }
                    if (otherRoots.has(o)) {
                        hits.add(new long[] {10 + otherRoots.get(o), o, 0, 0, 0, 0, k});
                    }
                }
                next[k] = new LongMap(1 << 12);
            }
            if (looked == 0) {
                break;
            }
            staticHits.clear();
            scan(pass);
            for (long[] sh : staticHits) {
                hits.add(new long[] {3, sh[2], 0, 0, sh[0], sh[1], sh[3]});
            }
            long fresh = 0;
            long all = 0;
            for (int k = 0; k < nk; k++) {
                fresh += next[k].size;
                all += seen[k].size;
                frontier[k] = next[k];
            }
            w.println("weak pass " + (pass - 3) + ": looked for holders of " + looked + " objects, found " + fresh + " new, " + all
                + " in all  (" + (System.currentTimeMillis() - t0) / 1000 + " s)");
            for (int n = printed; n < hits.size(); n++) {
                owned[(int) hits.get(n)[6]] = true;
            }
            printed = report(w, hits, printed, wl, pass, found, count);
            w.flush();
            if (all > 3_000_000 || fresh > 1_000_000) {
                w.println("stopping: reached the objects that everything hangs on");
                break;
            }
        }
        skipIsland = null;
        w.println();
        w.println("summary, per kind of weak reference:");
        for (int k = 0; k < nk; k++) {
            w.println("   " + (owned[k] ? "reachable from outside (see the roots above)" : "owned only by the old world itself       ") + "   "
                + kinds.get(k).getValue()[0] + "x  " + kinds.get(k).getKey());
        }
        w.println();
        w.println("roots found (how often each was reached):");
        for (Map.Entry<String, int[]> e : count.entrySet()) {
            w.println("   " + e.getValue()[0] + "x  " + e.getKey());
        }
    }

    /** While set, holders that are in this set (the old world) are not followed. */
    private static LongMap skipIsland;

    private static LongMap closure;
    private static LongMap weak;
    private static final Map<Long, Integer> refKinds = new HashMap<>();

    /** 0 = not a reference object, 1 = weak, phantom or final, 2 = soft. */
    private static int refKind(long cid) {
        Integer k = refKinds.get(cid);
        if (k != null) {
            return k;
        }
        int kind = 0;
        boolean soft = false;
        for (Cls c = classes.get(cid); c != null; c = classes.get(c.superId)) {
            String n = className(c.id);
            if (n.equals("java.lang.ref.SoftReference")) {
                soft = true;
            }
            if (n.equals("java.lang.ref.Reference")) {
                kind = soft ? 2 : 1;
            }
        }
        refKinds.put(cid, kind);
        return kind;
    }

    private static int report(PrintWriter w, List<long[]> hits, int from, String[] label, int pass, Map<String, String> found, Map<String, int[]> count) {
        for (int n = from; n < hits.size(); n++) {
            long[] h = hits.get(n);
            String root;
            if (h[0] == 1) {
                root = "STACK of " + threadName((int) h[2]) + ", frame " + frameName((int) h[2], (int) h[3]);
            } else if (h[0] == 2) {
                root = "NATIVE (JNI global) reference";
            } else if (h[0] == 3) {
                root = "STATIC " + className(h[4]) + "." + strings.get(h[5]);
            } else {
                long k = h[0] - 10;
                root = k == 8 ? "THREAD object " + threadNameOf(h[1]) : k == 2 ? "native-code local of a thread" : k == 4 ? "native stack of a thread"
                    : k == 7 ? "a lock in use" : k == 6 ? "thread block" : "root of kind " + k;
            }
            StringBuilder b = new StringBuilder();
            long cur = h[1];
            int hops = 0;
            LongMap sn = seen[(int) h[6]];
            while (cur != 0 && hops < 400) {
                int i = sn.find(cur);
                if (sn.keys[i] != cur) {
                    break;
                }
                if (hops < 45) {
                    String f = sn.fld[i] == -1 ? "[]" : sn.fld[i] == 0 ? "" : "." + strings.get(sn.fld[i]);
                    b.append("      -> ").append(className(sn.cls[i])).append(f).append('\n');
                }
                if (sn.vals[i] == 0 && weak != null && weak.has(cur)) {
                    int j = closure.find(weak.get(cur));
                    b.append("      ~weak~> ").append(closure.keys[j] == weak.get(cur) ? className(closure.cls[j]) : "?").append('\n');
                }
                cur = sn.vals[i];
                hops++;
            }
            String key = root + "  ==>  target " + label[(int) h[6]];
            count.computeIfAbsent(key, x -> new int[1])[0]++;
            if (!found.containsKey(key) && found.size() < 400) {
                found.put(key, "");
                w.println();
                w.println("ROOT (found in pass " + pass + "): " + key);
                w.print(b);
                w.println("      (" + hops + " steps)");
            }
        }
        return hits.size();
    }

    private static String threadName(int serial) {
        long[] t = threads.get(serial);
        return "thread #" + serial + (t == null ? "" : " " + threadNameOf(t[0]));
    }

    private static String threadNameOf(long threadObject) {
        String n = threadNames.get(threadObject);
        return n == null ? "@" + Long.toHexString(threadObject) : "\"" + n + "\"";
    }

    private static String frameName(int serial, int frame) {
        long[] t = threads.get(serial);
        long[] tr = t == null ? null : traces.get((int) t[1]);
        StringBuilder b = new StringBuilder("#" + frame);
        if (tr != null) {
            for (int i = Math.max(0, frame); i < Math.min(tr.length, frame + 5); i++) {
                b.append(i == frame ? " " : " < ").append(frames.get(tr[i]));
            }
        }
        return b.toString();
    }

    private static boolean isThread(long cid) {
        for (Cls k = classes.get(cid); k != null; k = classes.get(k.superId)) {
            if (k.id == threadClass) {
                return true;
            }
        }
        return false;
    }

    /** What a weak or phantom reference points at is not "held" by it; a soft reference is followed (and shows in the chain). */
    private static boolean weakReferent(Cls c, int index) {
        if (!"referent".equals(strings.get(c.refName[index]))) {
            return false;
        }
        for (Cls k = c; k != null; k = classes.get(k.superId)) {
            String n = className(k.id);
            if (n.equals("java.lang.ref.SoftReference")) {
                return false;
            }
            if (n.equals("java.lang.ref.Reference")) {
                return true;
            }
        }
        return false;
    }

    private static long fieldAt(long cid, String name, int type) {
        int off = 0;
        for (Cls k = classes.get(cid); k != null; k = classes.get(k.superId)) {
            for (int i = 0; i < k.types.length; i++) {
                if (k.types[i] == type && name.equals(strings.get(k.names[i]))) {
                    int p = pos + off;
                    return type == 2 ? at8(p) : (buf[p] & 0xFF) << 24 | (buf[p + 1] & 0xFF) << 16 | (buf[p + 2] & 0xFF) << 8 | (buf[p + 3] & 0xFF);
                }
                off += width(k.types[i]);
            }
        }
        return type == 2 ? 0 : -1;
    }

    /** mode 0: names, classes, roots. mode 1: the objects asked for and the threads. mode 2 and up: one step backwards. */
    private static void scan(int mode) throws IOException {
        open(file);
        while (u1() != 0) {
            // header text
        }
        if (u4() != 8) {
            throw new IOException("unexpected id size");
        }
        u8();
        while (need(9)) {
            int tag = u1();
            u4();
            long len = u4() & 0xFFFFFFFFL;
            if (tag == 0x01 && mode == 0) {
                long id = u8();
                int n = (int) len - 8;
                need(n);
                strings.put(id, new String(buf, pos, n, StandardCharsets.UTF_8));
                pos += n;
                filePos += n;
            } else if (tag == 0x02 && mode == 0) {
                int serial = u4();
                long cid = u8();
                u4();
                classNameId.put(cid, u8());
                classBySerial.put(serial, cid);
            } else if (tag == 0x04 && mode == 0) {
                long fid = u8();
                long method = u8();
                u8();
                u8();
                Long cid = classBySerial.get(u4());
                u4();
                String cn = cid == null ? "?" : className(cid);
                frames.put(fid, cn.substring(cn.lastIndexOf('.') + 1) + "." + strings.get(method));
            } else if (tag == 0x05 && mode == 0) {
                int serial = u4();
                u4();
                long[] f = new long[u4()];
                for (int i = 0; i < f.length; i++) {
                    f[i] = u8();
                }
                traces.put(serial, f);
            } else if (tag == 0x0C || tag == 0x1C) {
                long end = filePos + len;
                while (filePos < end) {
                    heapRecord(mode);
                }
            } else {
                skip(len);
            }
        }
        in.close();
    }

    private static void heapRecord(int mode) throws IOException {
        int sub = u1();
        boolean meta = mode == 0;
        switch (sub) {
            case 0xFF: { long o = u8(); if (meta) { otherRoots.put(o, 255, 0, 0); } return; }
            case 0x01: { long o = u8(); u8(); if (meta) { jniRoots.put(o, 1, 0, 0); } return; }
            case 0x02: { long o = u8(); u4(); u4(); if (meta) { otherRoots.put(o, 2, 0, 0); } return; }
            case 0x03: { long o = u8(); int ts = u4(); int fr = u4(); if (meta) { frameRoots.put(o, ((long) ts << 32) | (fr & 0xFFFFFFFFL), 0, 0); } return; }
            case 0x04: { long o = u8(); u4(); if (meta) { otherRoots.put(o, 4, 0, 0); } return; }
            case 0x05: { u8(); return; }
            case 0x06: { long o = u8(); u4(); if (meta) { otherRoots.put(o, 6, 0, 0); } return; }
            case 0x07: { long o = u8(); if (meta) { otherRoots.put(o, 7, 0, 0); } return; }
            case 0x08: { long o = u8(); int ts = u4(); int tr = u4(); if (meta) { threads.put(ts, new long[] {o, tr}); otherRoots.put(o, 8, 0, 0); } return; }
            case 0x20: classDump(mode); return;
            case 0x21: {
                long o = u8();
                u4();
                long cid = u8();
                int n = u4();
                need(n);
                if (mode == -1) {
                    if (refKind(cid) == 1) {
                        long v = fieldAt(cid, "referent", 2);
                        if (v != 0 && closure.has(v)) {
                            weak.put(o, v, cid, 0);
                        }
                    }
                } else if (mode == 1) {
                    if (isA(cid, wanted)) {
                        targets.put(o, fieldAt(cid, "tickCount", 10), cid, 0);
                    } else if (isThread(cid)) {
                        long nm = fieldAt(cid, "name", 2);
                        if (nm != 0) {
                            nameStringOfThread.put(nm, o);
                        }
                    }
                } else if (mode >= 2) {
                    if (cid == stringClass && mode == 2) {
                        Long th = nameStringOfThread.get(o);
                        if (th != null) {
                            valueOfThread.put(fieldAt(cid, "value", 2), th);
                        }
                    }
                    Cls c = classes.get(cid);
                    if (c != null) {
                        layout(c);
                        int[] ro = c.refOff;
                        for (int i = 0; i < ro.length && ro[i] + 8 <= n; i++) {
                            long v = at8(pos + ro[i]);
                            if (v == 0) {
                                continue;
                            }
                            for (int k = 0; k < walks; k++) {
                                if (frontier[k].has(v) && !seen[k].has(o) && !weakReferent(c, i) && (skipIsland == null || !skipIsland.has(o))) {
                                    seen[k].put(o, v, cid, c.refName[i]);
                                    next[k].put(o, v, cid, c.refName[i]);
                                }
                            }
                        }
                    }
                }
                pos += n;
                filePos += n;
                return;
            }
            case 0x22: {
                long o = u8();
                u4();
                int n = u4();
                long ecid = u8();
                if (mode < 2) {
                    skip(8L * n);
                } else {
                    for (int i = 0; i < n; i++) {
                        long v = u8();
                        if (v == 0) {
                            continue;
                        }
                        for (int k = 0; k < walks; k++) {
                            if (frontier[k].has(v) && !seen[k].has(o) && (skipIsland == null || !skipIsland.has(o))) {
                                seen[k].put(o, v, ecid, -1);
                                next[k].put(o, v, ecid, -1);
                            }
                        }
                    }
                }
                return;
            }
            case 0x23: {
                long o = u8();
                u4();
                int n = u4();
                int type = u1();
                long bytes = (long) n * width(type);
                Long th = mode == 3 && bytes <= 1024 ? valueOfThread.get(o) : null;
                if (th != null && type == 8) {
                    need((int) bytes);
                    threadNames.put(th, new String(buf, pos, (int) bytes, StandardCharsets.ISO_8859_1));
                    pos += (int) bytes;
                    filePos += bytes;
                } else {
                    skip(bytes);
                }
                return;
            }
            default:
                throw new IOException("heap record " + Integer.toHexString(sub) + " at " + filePos);
        }
    }

    private static void classDump(int mode) throws IOException {
        long cid = u8();
        u4();
        long sup = u8();
        u8();
        u8();
        u8();
        u8();
        u8();
        u4();
        int cp = u2();
        for (int i = 0; i < cp; i++) {
            u2();
            skip(width(u1()));
        }
        int ns = u2();
        for (int i = 0; i < ns; i++) {
            long name = u8();
            int t = u1();
            if (t == 2) {
                long v = u8();
                if (mode >= 2 && v != 0) {
                    for (int k = 0; k < walks; k++) {
                        if (frontier[k].has(v)) {
                            staticHits.add(new long[] {cid, name, v, k});
                        }
                    }
                }
            } else {
                skip(width(t));
            }
        }
        int nf = u2();
        Cls c = mode == 0 ? new Cls() : null;
        if (c != null) {
            c.id = cid;
            c.superId = sup;
            c.types = new byte[nf];
            c.names = new long[nf];
        }
        for (int i = 0; i < nf; i++) {
            long name = u8();
            int t = u1();
            if (c != null) {
                c.names[i] = name;
                c.types[i] = (byte) t;
            }
        }
        if (c != null) {
            classes.put(cid, c);
        }
    }
}

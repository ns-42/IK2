package wf.tweaks.leaks;

import java.lang.management.ManagementFactory;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.management.ObjectName;
import net.neoforged.fml.loading.FMLPaths;
import wf.tweaks.perf.WfPerf;

/**
 * Test tool, runs only when asked for by {@code heapwho=NAME} in config/wf_perf.properties: writes a heap dump
 * (several GB, the game stands still meanwhile), then starts {@link WfHprof} as a separate program to find what
 * holds the old integrated servers, and that program deletes the dump again. Result: logs/wf_heapwho_NAME.txt.
 */
public final class WfHeapWho {
    private static volatile ProcessHandle READER;

    private WfHeapWho() {
    }

    public static void run(String name) {
        String clean = name.replaceAll("[^A-Za-z0-9_]", "");
        if (clean.isEmpty()) {
            return;
        }
        Thread t = new Thread(() -> {
            Path logs = FMLPaths.GAMEDIR.get().resolve("logs");
            Path dump = logs.resolve("wf_heap_" + clean + ".hprof");
            Path out = logs.resolve("wf_heapwho_" + clean + ".txt");
            try {
                // a reader left over from an earlier try is stopped first: a program run with the same Java as the game whose
                // parent (the game that started it) is gone. A running game or server always has a live parent (its launcher).
                String mine = ProcessHandle.current().info().command().orElse("?");
                ProcessHandle.allProcesses().forEach(ph -> {
                    try {
                        if (ph.pid() != ProcessHandle.current().pid() && mine.equalsIgnoreCase(ph.info().command().orElse(""))
                            && (ph.parent().isEmpty() || READER == ph)) {
                            WfPerf.write("leaks: stopping a leftover heap dump reader, pid " + ph.pid() + ", cpu "
                                + ph.info().totalCpuDuration().map(d -> d.toSeconds() + " s").orElse("?"));
                            ph.destroyForcibly();
                        }
                    } catch (Throwable ignored) {
                        // not ours to look at
                    }
                });
                if (READER != null && READER.isAlive()) {
                    READER.destroyForcibly();
                }
                Thread.sleep(1500L);
                try (java.util.stream.Stream<Path> old = Files.list(logs)) {
                    for (Path f : (Iterable<Path>) old::iterator) {
                        String n = f.getFileName().toString();
                        if (n.startsWith("wf_heap_") && n.endsWith(".hprof")) {
                            Files.deleteIfExists(f);
                        }
                    }
                }
                Files.deleteIfExists(dump);
                Files.writeString(logs.resolve("wf_heapwho_" + clean + "_info.txt"),
                    "old world objects still in memory: " + WfLeaks.oldWorlds() + "\n" + WfLeaks.describeServers());
                long t0 = System.currentTimeMillis();
                ManagementFactory.getPlatformMBeanServer().invoke(new ObjectName("com.sun.management:type=HotSpotDiagnostic"), "dumpHeap",
                    new Object[] {dump.toString(), Boolean.TRUE}, new String[] {String.class.getName(), boolean.class.getName()});
                WfPerf.write("leaks: heap dump written, " + (Files.size(dump) >> 20) + " MB in " + (System.currentTimeMillis() - t0) / 1000 + " s");
                String java = ProcessHandle.current().info().command().orElse("java");
                Path jar = FMLPaths.GAMEDIR.get().resolve("mods").resolve("wf_tweaks-1.0.0.jar");
                // a name that starts with "c" asks about the client side of the old world (its player), any other about its server
                boolean clientSide = clean.startsWith("c");
                READER = new ProcessBuilder(java, "-Xmx6g", "-Dwf.only=" + (clientSide ? WfLeaks.oldPlayerTicks() : WfLeaks.oldServerTicks()), "-cp", jar.toString(),
                    "wf.tweaks.leaks.WfHprof", dump.toString(), out.toString(),
                    clientSide ? "net.minecraft.client.player.LocalPlayer" : "net.minecraft.client.server.IntegratedServer,net.minecraft.server.dedicated.DedicatedServer", "40")
                    .redirectErrorStream(true).redirectOutput(logs.resolve("wf_heapwho_" + clean + ".log").toFile()).start().toHandle();
                WfPerf.write("leaks: heap dump reader started");
            } catch (Throwable e) {
                WfPerf.write("leaks: heap dump failed: " + e);
                try {
                    Files.writeString(out, "failed: " + e + "\n");
                    Files.deleteIfExists(dump);
                } catch (Throwable ignored) {
                    // nothing more to do
                }
            }
        }, "wf-heap-who");
        t.setDaemon(true);
        t.start();
    }
}

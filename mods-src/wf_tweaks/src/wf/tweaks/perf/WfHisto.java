package wf.tweaks.perf;

import java.lang.management.ManagementFactory;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.management.ObjectName;
import net.neoforged.fml.loading.FMLPaths;

/**
 * Writes what the memory is filled with (how many objects of each kind, and their size) to logs/wf_histo_NAME.txt.
 * Asked for by changing histo=NAME in wf_perf.properties while the game runs. The game stops for a few seconds.
 */
public final class WfHisto {
    private WfHisto() {
    }

    /** Test only: which fields mods have added to every item stack, and what a new stack holds in them. */
    private static String stackFields() throws Exception {
        StringBuilder b = new StringBuilder("ItemStack fields (a new stack of sticks):\n");
        Class<?> c = net.minecraft.world.item.ItemStack.class;
        Object stack = c.getConstructor(net.minecraft.world.level.ItemLike.class).newInstance(net.minecraft.world.item.Items.STICK);
        for (java.lang.reflect.Field fd : c.getDeclaredFields()) {
            if (java.lang.reflect.Modifier.isStatic(fd.getModifiers())) {
                continue;
            }
            String v = "";
            if (!fd.getType().isPrimitive()) {
                try {
                    fd.setAccessible(true);
                    Object o = fd.get(stack);
                    v = o == null ? "null" : o.getClass().getName();
                } catch (Throwable e) {
                    v = "? " + e.getClass().getSimpleName();
                }
            }
            b.append("  ").append(fd.getType().getName()).append(' ').append(fd.getName()).append(" = ").append(v).append('\n');
        }
        return b.append('\n').toString();
    }

    public static void dump(String name) {
        String clean = name.replaceAll("[^A-Za-z0-9_]", "");
        if (clean.isEmpty()) {
            return;
        }
        Thread t = new Thread(() -> {
            Path f = FMLPaths.GAMEDIR.get().resolve("logs").resolve("wf_histo_" + clean + ".txt");
            String out;
            try {
                Runtime rt = Runtime.getRuntime();
                long before = (rt.totalMemory() - rt.freeMemory()) >> 20;
                Object r = ManagementFactory.getPlatformMBeanServer().invoke(
                    new ObjectName("com.sun.management:type=DiagnosticCommand"), "gcClassHistogram",
                    new Object[] {new String[0]}, new String[] {String[].class.getName()});
                String s = String.valueOf(r);
                String[] lines = s.split("\n");
                StringBuilder b = new StringBuilder();
                b.append("old world objects still in memory (weakly watched): ").append(wf.tweaks.leaks.WfLeaks.oldWorlds()).append('\n');
                b.append("heap before ").append(before).append(" MB, after ").append((rt.totalMemory() - rt.freeMemory()) >> 20)
                    .append(" MB, max ").append(rt.maxMemory() >> 20).append(" MB, classes ").append(lines.length).append('\n');
                for (int i = 0; i < lines.length; i++) {
                    if (i < 1500 || i >= lines.length - 2) {
                        b.append(lines[i].stripTrailing()).append('\n');
                    }
                }
                // one-of-a-kind objects: if there are more of these than there should be, an old world is still held
                java.util.regex.Pattern watch = java.util.regex.Pattern.compile("\\.(ClientLevel|ClientPacketListener|IntegratedServer"
                    + "|ServerLevel|RecipeManager|JeiRuntime|JeiStarter|LevelRenderer|ClientChunkCache|ReloadableServerResources"
                    + "|ServerScriptManager|ClientScriptManager|RecipeMap|IngredientFilter|LocalPlayer|ServerPlayer|ClientRecipeBook"
                    + "|ServerChunkCache|ChunkMap|RecipeManagerInternal|IngredientManager|ClientAdvancements|ServerAdvancementManager"
                    + "|LootDataManager|TagManager|MultiPlayerGameMode|RenderSectionManager|ClientWorld|DhClientLevel|DhClientServerLevel"
                    + "|KubeJSContext|RecipesKubeEvent|ParticleEngine|WorldMapSession|MinimapSession|AuxRecipeManager)( \\(|$)");
                b.append("\nwatched classes (anywhere in the list):\n");
                for (String line : lines) {
                    String row = line.stripTrailing();
                    if (watch.matcher(row).find()) {
                        b.append(row).append('\n');
                    }
                }
                out = b.toString();
            } catch (Throwable e) {
                out = "failed: " + e + "\n";
            }
            try {
                out = stackFields() + WfRhino.report() + out;
            } catch (Throwable e) {
                out = "stack fields failed: " + e + "\n" + out;
            }
            try {
                Files.writeString(f, out);
            } catch (Exception e) {
                // nothing to do
            }
        }, "wf-histo");
        t.setDaemon(true);
        t.start();
    }
}

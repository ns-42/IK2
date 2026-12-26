package wf.handson;

import dev.vitral.diegesiscauldron.client.CauldronClient;
import net.neoforged.fml.ModList;

/** Hands-On Alchemy's own item rows, asked for only while that mod is installed and answers. */
public final class CauldronRows {
    private static boolean on = ModList.get().isLoaded("diegesis_cauldron");

    private CauldronRows() {}

    public static void after() {
        if (!on) return;
        try { Rows.after(); } catch (LinkageError e) { off(e); }
    }

    public static int[] center(int slot) {
        if (!on) return null;
        try { return Rows.center(slot); } catch (LinkageError e) { off(e); return null; }
    }

    public static boolean onRows(double x, double y) {
        if (!on) return false;
        try { return Rows.onRows(x, y); } catch (LinkageError e) { off(e); return false; }
    }

    private static void off(LinkageError e) {
        on = false;
        System.out.println("[wf_handson] Hands-On Alchemy's item rows left alone: " + e);
    }

    /** Apart, so its class is only looked up when the mod is there. */
    private static final class Rows {
        static void after() { CauldronClient.drawerAfterLibrary(); }
        static int[] center(int slot) { return CauldronClient.drawerCenter(slot); }
        static boolean onRows(double x, double y) { return CauldronClient.drawerOnRows(x, y); }
    }
}

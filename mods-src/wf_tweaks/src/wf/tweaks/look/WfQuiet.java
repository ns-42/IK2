package wf.tweaks.look;

/** small "said it once" switches for the look mixins */
public final class WfQuiet {
    private static boolean sprSaid;

    private WfQuiet() {
    }

    public static void sprNote(String note) {
        if (!sprSaid) {
            sprSaid = true;
            System.out.println("[wf_tweaks] Sound Physics Aeronautics' chat line is kept out of the chat from now on: " + note);
        }
    }
}

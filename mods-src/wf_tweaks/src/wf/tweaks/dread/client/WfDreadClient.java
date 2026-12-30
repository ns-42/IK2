package wf.tweaks.dread.client;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.world.entity.EntityType;
import net.neoforged.fml.ModList;
import wf.tweaks.dread.WfDread;
import wf.tweaks.perf.WfPerf;

/**
 * Client side of the Dread work. Nothing here names an Ice and Fire class; that is all in DreadIaf, which is only
 * touched when the mod is installed, and every failure there leaves the game as Ice and Fire ships it.
 */
public final class WfDreadClient {
    /** human-shaped copies of the Dread models for Ragdollified to draw, by mob id; rebuilt with the renderers */
    static final Map<String, HumanoidModel<?>> RAGDOLL = new ConcurrentHashMap<>();
    private static boolean said;

    private WfDreadClient() {
    }

    /** called when the game has built its mob renderers; a new map when one of them is replaced, else null */
    public static Map<EntityType<?>, EntityRenderer<?>> renderers(EntityRendererProvider.Context context,
                                                                 Map<EntityType<?>, EntityRenderer<?>> made) {
        try {
            RAGDOLL.clear();
            if (made == null || !ModList.get().isLoaded("iceandfire")) {
                return null;
            }
            WfPerf.refresh();
            if (!WfPerf.dreadAnim && !WfPerf.dreadRagdoll) {
                return null;
            }
            return DreadIaf.apply(context, made);
        } catch (Throwable t) {
            if (!said) {
                said = true;
                System.out.println("[wf_tweaks] dread: left as Ice and Fire ships them (" + t + ")");
            }
            return null;
        }
    }

    public static boolean hasRagdollModel(EntityType<?> type) {
        if (type == null || RAGDOLL.isEmpty()) {
            return false;
        }
        return RAGDOLL.containsKey(String.valueOf(EntityType.getKey(type)));
    }

    /** the human-shaped copy for a knight, lich or ghoul, or null */
    public static HumanoidModel<?> ragdollModel(String mobType) {
        return WfDread.kind(mobType) == WfDread.STANDARD ? RAGDOLL.get(mobType) : null;
    }
}

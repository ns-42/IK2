package wf.tweaks.iaf;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.resources.ResourceLocation;

/** The sea serpent's pose models, built once each instead of several times per frame. Emptied when resources reload. */
public final class WfPoseCache {
    private static final Map<ResourceLocation, Object> POSES = new ConcurrentHashMap<>();

    private WfPoseCache() {
    }

    public static Object get(ResourceLocation id) {
        return id == null ? null : POSES.get(id);
    }

    public static void put(ResourceLocation id, Object model) {
        if (id != null && model != null) {
            POSES.put(id, model);
        }
    }

    public static void clear() {
        POSES.clear();
    }
}

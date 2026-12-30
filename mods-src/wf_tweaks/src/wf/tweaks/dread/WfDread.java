package wf.tweaks.dread;

import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import wf.tweaks.perf.WfPerf;

/**
 * Ice and Fire's humanoid Dread mobs. They are drawn with the mod's own model system, which neither the resource pack's
 * animations nor Ragdollified can read, so they stood stiff and died the vanilla way. This class only names them; the
 * work is in wf.tweaks.dread.client and the wf.tweaks.mixin.dread mixins. No client class is named here.
 */
public final class WfDread {
    public static final String THRALL = "iceandfire:dread_thrall";
    public static final String KNIGHT = "iceandfire:dread_knight";
    public static final String LICH = "iceandfire:dread_lich";
    public static final String GHOUL = "iceandfire:dread_ghoul";
    /** not one of them */
    public static final int NONE = 0;
    /** thin limbs, 64x32 picture in the skeleton layout: the thrall */
    public static final int SKELETON = 1;
    /** human build with pieces of its own on a 128x64 picture: knight, lich, ghoul */
    public static final int STANDARD = 2;

    private static volatile boolean resolved;
    private static EntityType<?> thrall;
    private static EntityType<?> knight;
    private static EntityType<?> lich;
    private static EntityType<?> ghoul;

    private WfDread() {
    }

    /** which humanoid Dread mob an id names; NONE when the ragdoll switch is off */
    public static int kind(String id) {
        if (id == null || !WfPerf.dreadRagdoll || !id.startsWith("iceandfire:dread_")) {
            return NONE;
        }
        if (id.equals(THRALL)) {
            return SKELETON;
        }
        return id.equals(KNIGHT) || id.equals(LICH) || id.equals(GHOUL) ? STANDARD : NONE;
    }

    /** the same for a living mob; cheap enough to ask every frame */
    public static int kind(Entity entity) {
        if (entity == null || !WfPerf.dreadRagdoll) {
            return NONE;
        }
        if (!resolved) {
            resolve();
        }
        EntityType<?> t = entity.getType();
        if (t == thrall && t != null) {
            return SKELETON;
        }
        return t != null && (t == knight || t == lich || t == ghoul) ? STANDARD : NONE;
    }

    public static EntityType<?> type(String id) {
        try {
            return BuiltInRegistries.ENTITY_TYPE.getOptional(ResourceLocation.parse(id)).orElse(null);
        } catch (Throwable t) {
            return null;
        }
    }

    private static synchronized void resolve() {
        if (resolved) {
            return;
        }
        thrall = type(THRALL);
        knight = type(KNIGHT);
        lich = type(LICH);
        ghoul = type(GHOUL);
        resolved = true;
    }
}

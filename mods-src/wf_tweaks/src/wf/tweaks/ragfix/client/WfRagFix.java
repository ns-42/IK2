package wf.tweaks.ragfix.client;

import com.mojang.blaze3d.vertex.PoseStack;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import it.unimi.dsi.fastutil.ints.Int2ObjectOpenHashMap;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.HierarchicalModel;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.world.entity.LivingEntity;
import wf.tweaks.perf.WfPerf;

/**
 * Three corrections to Ragdollified's ragdolls for mobs it has no ready-made body for (client only; nothing of that mod
 * is named here, the wf.tweaks.mixin.ragfix mixins do the hooking).
 */
public final class WfRagFix {
    /** part names no human-shaped model has; two different ones mark an animal */
    private static final Set<String> ANIMAL = Set.of("tail", "neck", "hips", "mane", "snout", "hoof", "hooves", "trunk", "udder", "antler", "antlers");
    private static final Map<Class<?>, Boolean> ANIMAL_MODEL = new ConcurrentHashMap<>();
    private static Field children;
    private static boolean childrenFailed;
    private static Method scale;
    private static boolean scaleLooked;
    private static final Set<String> SAID = ConcurrentHashMap.newKeySet();

    private WfRagFix() {
    }

    /**
     * Ragdollified takes any model whose parts include head, body, two arms and two legs for a human. Some four-legged
     * models call their front legs arms (Naturalist's giraffe), and got a human body in their skin. True for a model
     * that is not a HumanoidModel and has at least two parts only an animal has; the caller then answers "not human"
     * and the mob goes on to the measured body like its neighbours.
     */
    public static boolean looksLikeAnAnimal(EntityModel<?> model) {
        if (!WfPerf.ragGiraffe || model == null || model instanceof HumanoidModel<?> || !(model instanceof HierarchicalModel<?> tree)) {
            return false;
        }
        Boolean known = ANIMAL_MODEL.get(model.getClass());
        if (known != null) {
            return known;
        }
        boolean animal = false;
        try {
            Set<String> found = new HashSet<>();
            names(tree.root(), found, 0);
            animal = found.size() >= 2;
            if (animal) {
                say("names", "ragdolls: " + model.getClass().getName() + " has arms and legs by name but also " + found
                    + ", so it is not treated as a human");
            }
        } catch (Throwable t) {
            animal = false;
        }
        ANIMAL_MODEL.put(model.getClass(), animal);
        return animal;
    }

    @SuppressWarnings("unchecked")
    private static void names(ModelPart part, Set<String> found, int depth) throws ReflectiveOperationException {
        if (part == null || depth > 16 || childrenFailed) {
            return;
        }
        if (children == null) {
            try {
                Field f = ModelPart.class.getDeclaredField("children");
                f.setAccessible(true);
                children = f;
            } catch (Throwable t) {
                childrenFailed = true;
                return;
            }
        }
        Object map = children.get(part);
        if (!(map instanceof Map<?, ?> kids)) {
            return;
        }
        for (Map.Entry<String, ModelPart> e : ((Map<String, ModelPart>) kids).entrySet()) {
            String name = e.getKey();
            if (name != null) {
                // left_front_leg, tailTip, Neck2 ... -> words
                for (String word : name.replaceAll("([a-z])([A-Z])", "$1_$2").toLowerCase().split("[^a-z]+")) {
                    if (ANIMAL.contains(word)) {
                        found.add(word.equals("hooves") ? "hoof" : word.equals("antlers") ? "antler" : word);
                    }
                }
            }
            names(e.getValue(), found, depth + 1);
        }
    }

    /**
     * Ragdollified looks for the renderer's scale method by its shape and gives up when two methods have that shape;
     * another mod adds a second one here, so every measured body ignored its renderer's scale. This finds the real one
     * by name. Null when the switch is off or it cannot be found (the mod's own search then runs).
     */
    public static Method scaleMethod() {
        if (!WfPerf.ragScale) {
            return null;
        }
        if (!scaleLooked) {
            scaleLooked = true;
            try {
                for (Method m : LivingEntityRenderer.class.getDeclaredMethods()) {
                    Class<?>[] p = m.getParameterTypes();
                    if (m.getName().equals("scale") && m.getReturnType() == void.class && p.length == 3 && p[0] == LivingEntity.class
                        && p[1] == PoseStack.class && p[2] == float.class && !Modifier.isStatic(m.getModifiers())) {
                        m.setAccessible(true);
                        scale = m;
                        break;
                    }
                }
            } catch (Throwable t) {
                scale = null;
            }
            say("scale", scale != null ? "ragdolls: measured bodies use the renderer's scale again (found by name)"
                : "ragdolls: the renderer's scale method was not found by name either");
        }
        return scale;
    }

    public static boolean remeasure() {
        return WfPerf.ragRemeasure;
    }

    /** the mob's own size attribute on top of its renderer's scale */
    public static float withSize(float scale, LivingEntity entity) {
        if (!WfPerf.ragScale || entity == null) {
            return scale;
        }
        float all = scale * entity.getScale();
        return Float.isFinite(all) && all >= 0.05F && all <= 16.0F ? all : scale;
    }

    /** the size of an Easy NPC mob (our goblins) whose human ragdoll is drawn at that size by wf_layers; 1 for all others */
    public static float npcSize(String mobType, float size) {
        return WfPerf.ragScale && mobType != null && mobType.startsWith("easy_npc:") && size > 0.05F && size < 4.0F
            && Math.abs(size - 1.0F) >= 0.01F ? size : 1.0F;
    }

    /** ragdolls are built on the game's and on a physics thread */
    private static final ThreadLocal<Float> BUILDING = new ThreadLocal<>();
    /** render thread only: the size of the ragdoll being drawn */
    public static float drawing = 1.0F;

    public static void building(float size) {
        if (size == 1.0F) {
            BUILDING.remove();
        } else {
            BUILDING.set(size);
            say("npcSize", "ragdolls: small and large goblins get a body and armour of their size");
        }
    }

    public static float building() {
        Float size = BUILDING.get();
        return size == null ? 1.0F : size;
    }

    /** which model each mob was last drawn with (render thread only); some renderers switch between adult and baby */
    private static final Int2ObjectOpenHashMap<EntityModel<?>> LAST_MODEL = new Int2ObjectOpenHashMap<>();
    /** set only while one mob is measured again: the model to measure, whatever the renderer holds at that moment */
    public static EntityModel<?> forced;
    public static boolean forcedUsed;

    public static void drawn(LivingEntity entity, EntityModel<?> model) {
        if (!WfPerf.ragRemeasure || model == null) {
            return;
        }
        int id = entity.getId();
        if (LAST_MODEL.get(id) != model) {
            if (LAST_MODEL.size() > 2048) {
                LAST_MODEL.clear();
            }
            LAST_MODEL.put(id, model);
        }
    }

    public static EntityModel<?> lastModel(LivingEntity entity) {
        return LAST_MODEL.get(entity.getId());
    }

    /** the models are rebuilt with the renderers */
    public static void forget() {
        LAST_MODEL.clear();
    }

    /**
     * Lets the model decide which parts this one mob shows (saddle, chest, curled up ...), the way the renderer does
     * before drawing it, then puts every part back into its rest pose. A measurement taken next is the one the mod would
     * have taken anyway, without the parts the mob does not show.
     */
    @SuppressWarnings({"rawtypes", "unchecked"})
    public static boolean pose(EntityModel model, LivingEntity entity) {
        try {
            model.young = entity.isBaby();
            model.riding = false;
            model.attackTime = 0.0F;
            model.prepareMobModel(entity, 0.0F, 0.0F, 1.0F);
            model.setupAnim(entity, 0.0F, 0.0F, (float) entity.tickCount + 1.0F, 0.0F, 0.0F);
            rest(model);
            return true;
        } catch (Throwable t) {
            say("pose:" + entity.getType(), "ragdolls: could not pose the model of " + entity.getType() + " before measuring (" + t + ")");
            return false;
        }
    }

    private static void rest(EntityModel<?> model) throws IllegalAccessException {
        List<ModelPart> roots = new ArrayList<>();
        if (model instanceof HierarchicalModel<?> tree) {
            roots.add(tree.root());
        } else {
            for (Class<?> c = model.getClass(); c != null && c != Object.class; c = c.getSuperclass()) {
                for (Field f : c.getDeclaredFields()) {
                    if (f.getType() == ModelPart.class && !Modifier.isStatic(f.getModifiers())) {
                        f.setAccessible(true);
                        if (f.get(model) instanceof ModelPart part) {
                            roots.add(part);
                        }
                    }
                }
            }
        }
        List<ModelPart> all = new ArrayList<>();
        boolean known = false;
        for (ModelPart root : roots) {
            for (ModelPart part : root.getAllParts().toList()) {
                all.add(part);
                known |= !PartPose.ZERO.equals(part.getInitialPose()) && !zero(part.getInitialPose());
            }
        }
        if (known) { // a model whose parts never got a rest pose keeps the one it has
            all.forEach(ModelPart::resetPose);
        }
    }

    private static boolean zero(PartPose p) {
        return p == null || p.x == 0 && p.y == 0 && p.z == 0 && p.xRot == 0 && p.yRot == 0 && p.zRot == 0;
    }

    public static boolean body() {
        return WfPerf.ragBody;
    }

    /** models of the Citadel family (Alex's Mobs, Ice and Fire) are read and cut as well */
    public static boolean citadel(EntityModel<?> model) {
        return WfPerf.ragCitadel && WfCitadel.is(model);
    }

    /** the pieces of such a model for this mob; size[0] is set to the baby size */
    public static List<WfBody.Piece> citadelPieces(LivingEntity entity, EntityModel<?> model, java.util.function.Predicate<ModelPart.Cube> seen, float[] size)
        throws ReflectiveOperationException {
        java.util.Map<String, ModelPart> roots = WfCitadel.roots(model);
        size[0] = entity.isBaby() ? WfRagLook.babySize(model, roots) : 1.0F;
        WfRagLook.complete(entity, model, roots);
        if (forced != null) { // it has just died
            WfRagLook.remember(entity);
        }
        return WfBody.cut(roots, seen, true);
    }

    public static void say(String key, String line) {
        if (SAID.add(key)) {
            System.out.println("[wf_tweaks] " + line);
        }
    }
}

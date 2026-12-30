package wf.tweaks.ragfix.client;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.IdentityHashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import net.minecraft.core.Direction;
import org.joml.Vector3f;

/**
 * Reads the box models of the Citadel family - Citadel itself, the copy inside Alex's Mobs, and uranus, which Ice and
 * Fire uses - into vanilla model parts, so that a ragdoll can be cut from them (WfBody). Those models are not made of
 * ModelParts, which is why no ragdoll mod sees anything in them.
 *
 * Everything goes by field name, so one reader serves all three and none of them has to be there. The live model is
 * only read; boxes keep their own place on the picture. Always the resting pose, with the boxes this mob shows now.
 */
public final class WfCitadel {
    private static final Map<Class<?>, Boolean> KIND = new ConcurrentHashMap<>();
    private static final Map<Class<?>, Map<String, Field>> FIELDS = new ConcurrentHashMap<>();

    private WfCitadel() {
    }

    public static boolean is(Object model) {
        return model != null && KIND.computeIfAbsent(model.getClass(), c -> kindOf(c, "AdvancedEntityModel"));
    }

    private static boolean kindOf(Class<?> type, String name) {
        for (Class<?> c = type; c != null; c = c.getSuperclass()) {
            if (c.getSimpleName().equals(name)) {
                return true;
            }
        }
        return false;
    }

    /** the model's top parts by name, in its resting pose */
    public static Map<String, ModelPart> roots(EntityModel<?> model) throws ReflectiveOperationException {
        Map<Object, String> names = names(model);
        Set<Object> rests = resting(model);
        Map<String, ModelPart> roots = new LinkedHashMap<>();
        Set<Object> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        int i = 0;
        for (Object box : (Iterable<?>) method(model.getClass(), "parts").invoke(model)) {
            if (box != null && seen.add(box)) {
                roots.put(free(roots, name(names, box, i++)), part(box, names, rests, seen, new Vector3f(1.0F), 0));
            }
        }
        return roots;
    }

    /**
     * The boxes that know their resting place: those the model lists itself, and only in a model that ever wrote its
     * resting pose down. Boxes it does not list (two boxes with one name in a dragon) are never moved, so they are
     * where they belong.
     */
    private static Set<Object> resting(EntityModel<?> model) throws ReflectiveOperationException {
        Set<Object> listed = Collections.newSetFromMap(new IdentityHashMap<>());
        boolean written = false;
        for (Object box : (Iterable<?>) method(model.getClass(), "getAllParts").invoke(model)) {
            if (box != null && listed.add(box)) {
                for (String s : REST) {
                    written |= number(box, s, 0.0F) != 0.0F;
                }
            }
        }
        return written ? listed : Set.of();
    }

    /** what the model's own code calls its boxes; the boxes themselves often have no name */
    static Map<Object, String> names(EntityModel<?> model) throws ReflectiveOperationException {
        Map<Object, String> names = new IdentityHashMap<>();
        for (Class<?> c = model.getClass(); c != null && c != Object.class; c = c.getSuperclass()) {
            for (Field f : c.getDeclaredFields()) {
                if (!Modifier.isStatic(f.getModifiers()) && !f.getType().isPrimitive() && kindOf(f.getType(), "BasicModelPart")) {
                    f.setAccessible(true);
                    Object box = f.get(model);
                    if (box != null) {
                        names.putIfAbsent(box, f.getName());
                    }
                }
            }
        }
        return names;
    }

    private static final String[] REST = {"defaultPositionX", "defaultPositionY", "defaultPositionZ", "defaultRotationX", "defaultRotationY", "defaultRotationZ"};
    private static final String[] NOW = {"rotationPointX", "rotationPointY", "rotationPointZ", "rotateAngleX", "rotateAngleY", "rotateAngleZ"};

    private static ModelPart part(Object box, Map<Object, String> names, Set<Object> rests, Set<Object> seen, Vector3f scale, int depth) throws ReflectiveOperationException {
        Vector3f own = new Vector3f(number(box, "scaleX", 1.0F), number(box, "scaleY", 1.0F), number(box, "scaleZ", 1.0F));
        Vector3f mine = new Vector3f(scale).mul(own);
        Vector3f below = Boolean.TRUE.equals(get(box, "scaleChildren")) ? mine : scale;
        float width = number(box, "textureWidth", 64.0F);
        float height = number(box, "textureHeight", 32.0F);
        boolean mirror = Boolean.TRUE.equals(get(box, "mirror"));
        List<ModelPart.Cube> cubes = new ArrayList<>();
        if (get(box, "cubeList") instanceof List<?> list) {
            for (Object cube : list) {
                if (cube != null) {
                    cubes.add(cube(cube, mirror, width, height, mine));
                }
            }
        }
        Map<String, ModelPart> kids = new LinkedHashMap<>();
        if (depth < 48 && get(box, "childModels") instanceof List<?> list) {
            int i = 0;
            for (Object child : list) {
                if (child != null && seen.add(child)) {
                    kids.put(free(kids, name(names, child, i++)), part(child, names, rests, seen, below, depth + 1));
                }
            }
        }
        ModelPart part = new ModelPart(cubes, kids);
        String[] pose = rests.contains(box) ? REST : NOW;
        String off = rests.contains(box) ? "defaultOffset" : "offset";
        PartPose rest = PartPose.offsetAndRotation(
            (number(box, pose[0], 0.0F) + 16.0F * number(box, off + "X", number(box, "offsetX", 0.0F))) * scale.x,
            (number(box, pose[1], 0.0F) + 16.0F * number(box, off + "Y", number(box, "offsetY", 0.0F))) * scale.y,
            (number(box, pose[2], 0.0F) + 16.0F * number(box, off + "Z", number(box, "offsetZ", 0.0F))) * scale.z,
            number(box, pose[3], 0.0F), number(box, pose[4], 0.0F), number(box, pose[5], 0.0F));
        part.setInitialPose(rest);
        part.loadPose(rest);
        part.visible = !Boolean.FALSE.equals(get(box, "showModel"));
        return part;
    }

    /** one box: its size comes from its corners (some are grown), its place on the picture from its faces */
    private static ModelPart.Cube cube(Object cube, boolean mirror, float width, float height, Vector3f scale) throws ReflectiveOperationException {
        Vector3f from = new Vector3f(number(cube, "posX1", 0.0F), number(cube, "posY1", 0.0F), number(cube, "posZ1", 0.0F));
        Vector3f to = new Vector3f(number(cube, "posX2", 0.0F), number(cube, "posY2", 0.0F), number(cube, "posZ2", 0.0F));
        Vector3f low = new Vector3f(Float.MAX_VALUE);
        Vector3f high = new Vector3f(-Float.MAX_VALUE);
        float u = Float.MAX_VALUE;
        float v = Float.MAX_VALUE;
        boolean first = true;
        for (Object quad : (Object[]) get(cube, "quads")) {
            if (quad == null) {
                continue;
            }
            if (first) { // the first face looks to the +x side, unless this box is mirrored
                first = false;
                if (get(quad, "normal") instanceof Vector3f normal && normal.x != 0.0F) {
                    mirror = normal.x < 0.0F;
                }
            }
            for (Object corner : (Object[]) get(quad, "vertexPositions")) {
                Vector3f p = (Vector3f) get(corner, "position");
                low.min(p);
                high.max(p);
                u = Math.min(u, number(corner, "textureU", 0.0F) * width);
                v = Math.min(v, number(corner, "textureV", 0.0F) * height);
            }
        }
        if (low.x > high.x) { // no faces at all
            low.set(from);
            high.set(to);
            u = 0.0F;
            v = 0.0F;
        }
        // the picture goes by the box's plain size, so a scaled box keeps that size and is grown to where it belongs
        Vector3f size = new Vector3f(to).sub(from);
        Vector3f a = new Vector3f(low).mul(scale);
        Vector3f b = new Vector3f(high).mul(scale);
        Vector3f middle = new Vector3f(a).add(b).mul(0.5F);
        Vector3f grow = new Vector3f(b).sub(a).sub(size).mul(0.5F);
        ModelPart.Cube made = new ModelPart.Cube(Math.round(u), Math.round(v), middle.x - size.x * 0.5F, middle.y - size.y * 0.5F, middle.z - size.z * 0.5F,
            size.x, size.y, size.z, grow.x, grow.y, grow.z, mirror, width, height, EnumSet.allOf(Direction.class));
        if (Math.abs(scale.x - 1.0F) > 0.05F || Math.abs(scale.y - 1.0F) > 0.05F || Math.abs(scale.z - 1.0F) > 0.05F) {
            bounds(made, a, b);
        }
        return made;
    }

    private static Field[] edges;

    /** a cube remembers its size without the growth; the body has to know the real one */
    private static void bounds(ModelPart.Cube cube, Vector3f a, Vector3f b) throws ReflectiveOperationException {
        if (edges == null) {
            Field[] found = new Field[6];
            String[] names = {"minX", "minY", "minZ", "maxX", "maxY", "maxZ"};
            for (int i = 0; i < 6; i++) {
                found[i] = ModelPart.Cube.class.getDeclaredField(names[i]);
                found[i].setAccessible(true);
            }
            edges = found;
        }
        for (int i = 0; i < 3; i++) {
            edges[i].setFloat(cube, a.get(i));
            edges[i + 3].setFloat(cube, b.get(i));
        }
    }

    // ---------------------------------------------------------------- small things

    private static String name(Map<Object, String> names, Object box, int i) throws ReflectiveOperationException {
        String known = names.get(box);
        if (known == null && get(box, "boxName") instanceof String own && !own.isBlank()) {
            known = own;
        }
        return known == null ? "part" + i : known;
    }

    private static String free(Map<String, ModelPart> taken, String name) {
        String n = name;
        while (taken.containsKey(n)) {
            n += "'";
        }
        return n;
    }

    static Method method(Class<?> type, String name) throws NoSuchMethodException {
        for (Class<?> c = type; c != null; c = c.getSuperclass()) {
            for (Method m : c.getDeclaredMethods()) {
                if (m.getParameterCount() == 0 && m.getName().equals(name) && !m.isBridge()) {
                    m.setAccessible(true);
                    return m;
                }
            }
        }
        throw new NoSuchMethodException(type.getName() + "." + name);
    }

    private static Object get(Object of, String name) throws ReflectiveOperationException {
        Map<String, Field> known = FIELDS.computeIfAbsent(of.getClass(), c -> fields(c));
        Field f = known.get(name);
        return f == null ? null : f.get(of);
    }

    private static float number(Object of, String name, float otherwise) throws ReflectiveOperationException {
        return get(of, name) instanceof Number n ? n.floatValue() : otherwise;
    }

    /** every field by name, the most derived one where a name is used twice */
    private static Map<String, Field> fields(Class<?> type) {
        Map<String, Field> all = new HashMap<>();
        for (Class<?> c = type; c != null && c != Object.class; c = c.getSuperclass()) {
            for (Field f : c.getDeclaredFields()) {
                if (!Modifier.isStatic(f.getModifiers()) && !all.containsKey(f.getName())) {
                    f.setAccessible(true);
                    all.put(f.getName(), f);
                }
            }
        }
        return all;
    }
}

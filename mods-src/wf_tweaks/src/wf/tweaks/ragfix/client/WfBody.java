package wf.tweaks.ragfix.client;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.IdentityHashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Predicate;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.HierarchicalModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.model.geom.PartPose;
import org.joml.Matrix3f;
import org.joml.Matrix4f;
import org.joml.Quaternionf;
import org.joml.Vector3f;

/**
 * Cuts any part-based mob model into the jointed pieces of a ragdoll.
 *
 * What it does that a plain "every part with a box is a limb" does not:
 * - rotated sub-pieces ("neck_r1", how Blockbench exports a turned box) belong to the part they sit in, so a head stays
 *   one piece and turns around the head's own joint;
 * - ears, horns, snouts, saddles and the like are fixed to what they sit on;
 * - the trunk is the piece with the most material in it, not the one with the biggest outline, and the rest hangs off
 *   it in the model's own order;
 * - every box of the model ends up in exactly one piece: nothing is drawn twice, nothing is lost. Pieces there is no
 *   room for are fixed to their neighbour.
 *
 * Works on copies; the live model is only read. All lengths in model pixels, y down, like the model itself.
 */
public final class WfBody {
    public static final int MAX_PIECES = 10;

    private static final Set<String> TRUNK = Set.of("body", "torso", "abdomen", "thorax", "main");
    private static final Set<String> LIMB = Set.of("leg", "legs", "arm", "arms", "wing", "wings", "fin", "fins", "foot", "feet", "paw", "hand",
        "thigh", "shin", "finger", "fingers", "calf", "knee", "claw", "pincer", "tentacle", "flipper", "forearm", "elbow", "toe", "pleopod", "antenna", "antennae");
    private static final Set<String> SPINE = Set.of("neck", "head", "skull", "tail", "hips", "body", "torso", "abdomen", "thorax", "trunk", "shell");
    private static final Set<String> TRIM = Set.of("ear", "ears", "horn", "horns", "snout", "muzzle", "nose", "nostril", "nostrils", "mouth", "beak",
        "bill", "jaw", "eye", "eyes", "eyelid", "eyelids", "antler", "antlers", "tusk", "tusks", "mane", "whisker", "whiskers", "tooth", "teeth",
        "tongue", "crest", "comb", "wattle", "hair", "fur", "tuft", "beard", "saddle", "bridle", "reins", "chest", "bag", "bags", "seat", "collar",
        "spike", "spikes", "brow", "brows", "cheek", "cheeks", "lip", "lips", "chin", "ossicone", "ossicones");
    /** things that sit tight on what they are on, whatever their size */
    private static final Set<String> WORN = Set.of("saddle", "bridle", "reins", "collar", "bowtie", "hat", "mask", "seat", "mane", "armor", "carpet");
    private static final Set<String> SIDE = Set.of("left", "right", "l", "r", "front", "back", "middle", "mid", "hind", "fore", "rear", "bone", "main", "upper", "lower", "outer", "inner");

    /** only for chains: skin and cloth that never bend by themselves */
    private static final Set<String> SKIN = Set.of("membrane", "membranes", "loin", "loincloth", "pelt", "quill", "quills",
        "teeth", "belt", "whiskers", "fluff", "belly", "stomach", "hair", "hood", "crown", "headware", "headwear", "robe", "cloak", "cape", "sleeve",
        "chestplate", "dress", "spine", "spines", "spike", "spikes", "snake", "details", "fluke", "band", "rein", "stirrup", "iron");
    private static final Set<String> LATE = Set.of("club", "plume", "topjaw", "lowerjaw", "upperjaw");
    private static final Set<String> TAIL = Set.of("tail");
    private static final Set<String> FIN = Set.of("fin", "fins");

    private static Field children;
    private static Field cubes;
    /** true while a model of long chains is cut (dragons, serpents): see cut(roots, seen, chains) */
    private static boolean chains;

    private WfBody() {
    }

    /** one piece: where it is in the resting model, how big, what it hangs on and what is drawn for it */
    public static final class Piece {
        public String name;
        public int parent = -1;
        /** middle of the box in the model */
        public Vector3f centre;
        /** half the box, along the piece's own axes */
        public Vector3f half;
        /** the piece's own axes in the model */
        public Quaternionf turn;
        /** where it is joined to its parent, in the model */
        public Vector3f joint;
        public ModelPart drawn;
        /** middle of the box as seen from the drawn part's origin */
        public Vector3f drawnCentre;
    }

    private static final class Node {
        String name;
        Node parent;
        final List<Node> kids = new ArrayList<>();
        List<ModelPart.Cube> own = List.of();
        PartPose rest;
        Matrix4f at;
        Quaternionf turn;
        // only for a node that is a limb of its own:
        boolean limb;
        Node core;          // the node whose axes the box follows
        Matrix4f frame;
        Quaternionf frameTurn;
        Vector3f min;
        Vector3f max;
        float material;
        float size;
        Node up;            // the limb it hangs on, seen from the trunk
        Vector3f joint;
        int depth;
        int index = -1;

        Vector3f middle() {
            return frame.transformPosition(new Vector3f(min).add(max).mul(0.5F));
        }
    }

    /** null when the model cannot be read this way or has fewer than two pieces */
    public static List<Piece> cut(EntityModel<?> model, Predicate<ModelPart.Cube> seen) throws ReflectiveOperationException {
        Map<String, ModelPart> roots = new LinkedHashMap<>();
        if (model instanceof HierarchicalModel<?> tree) {
            roots.put("root", tree.root());
        } else {
            Set<ModelPart> below = Collections.newSetFromMap(new IdentityHashMap<>());
            Map<String, ModelPart> fields = new LinkedHashMap<>();
            for (Class<?> c = model.getClass(); c != null && c != Object.class; c = c.getSuperclass()) {
                for (Field f : c.getDeclaredFields()) {
                    if (f.getType() == ModelPart.class && !Modifier.isStatic(f.getModifiers())) {
                        f.setAccessible(true);
                        if (f.get(model) instanceof ModelPart part && !fields.containsValue(part)) {
                            fields.put(f.getName(), part);
                            for (ModelPart k : kids(part).values()) {
                                k.getAllParts().forEach(below::add);
                            }
                        }
                    }
                }
            }
            fields.forEach((n, p) -> {
                if (!below.contains(p)) {
                    roots.put(n, p);
                }
            });
        }
        return cut(roots, seen);
    }

    public static List<Piece> cut(Map<String, ModelPart> roots, Predicate<ModelPart.Cube> seen) throws ReflectiveOperationException {
        return cut(roots, seen, false);
    }

    /**
     * With chains: for models built from many short segments (Neck1, Neck2, Neck3 ...). There are only ten pieces to give
     * away, so every limb gets its first one before any gets a second; boxes that show nothing on the mob's picture are
     * never a piece; and a model that is one piece only is given back as one piece.
     */
    public static synchronized List<Piece> cut(Map<String, ModelPart> roots, Predicate<ModelPart.Cube> seen, boolean asChains) throws ReflectiveOperationException {
        chains = asChains;
        try {
            return cutNow(roots, seen);
        } finally {
            chains = false;
        }
    }

    private static List<Piece> cutNow(Map<String, ModelPart> roots, Predicate<ModelPart.Cube> seen) throws ReflectiveOperationException {
        Node top = new Node();
        top.name = "";
        top.rest = PartPose.ZERO;
        top.at = new Matrix4f();
        top.turn = new Quaternionf();
        boolean rests = false;
        for (ModelPart root : roots.values()) {
            rests |= root.getAllParts().anyMatch(p -> !still(p.getInitialPose()));
        }
        for (Map.Entry<String, ModelPart> e : roots.entrySet()) {
            read(e.getKey(), e.getValue(), top, rests, 0);
        }
        List<Node> all = new ArrayList<>();
        list(top, all);

        // which nodes are limbs of their own
        for (Node n : all) {
            n.limb = n != top && !turned(n) && holds(n);
        }
        for (Node n : all) {
            if (n.limb) {
                box(n, seen);
                n.limb = !chains || n.material > 0.0F;
            }
        }
        List<Node> limbs = new ArrayList<>();
        for (Node n : all) {
            if (n.limb) {
                limbs.add(n);
            }
        }
        if (limbs.isEmpty()) {
            return null;
        }
        // never a wing, a mane or a saddle, however large, as long as there is anything else
        Node trunk = limbs.stream().max(Comparator.comparingDouble(n -> n.material * (has(n, TRUNK) ? 1.5F : 1.0F)
            * (has(n, LIMB) || has(n, TRIM) || has(n, WORN) || chains && skin(n) ? 1.0E-4F : 1.0F)
            * (chains && !has(n, TRUNK) && has(n, SPINE) ? 0.3F : 1.0F))).orElseThrow();
        for (Node n : limbs) {
            if (n == trunk) {
                continue;
            }
            Node host = above(n);
            boolean big = n.size >= 0.5F && Math.max(n.max.x - n.min.x, Math.max(n.max.y - n.min.y, n.max.z - n.min.z)) >= 1.0F;
            boolean trim = host != null && (has(n, WORN) || chains && skin(n) || has(n, TRIM) && n.size < host.size * 0.35F);
            boolean crumb = n.size < trunk.size * 0.015F && !has(n, LIMB) && !has(n, SPINE);
            if (!big || trim || crumb) {
                n.limb = false;
            }
        }

        // the trunk first, everything else hung on it
        limbs.removeIf(n -> !n.limb);
        hang(limbs, trunk);
        List<Node> kept = choose(limbs, trunk);
        if (kept.size() < 2 && !chains) {
            return null;
        }
        for (Node n : limbs) {
            n.limb = n.index >= 0;
        }
        hang(kept, trunk);
        if (chains) {
            for (Node n : limbs) {
                if (n.index < 0) {
                    lengthen(n, trunk);
                }
            }
        }

        // who carries the boxes that are not limbs of their own
        List<Piece> out = new ArrayList<>();
        List<Map<String, ModelPart>> loads = new ArrayList<>();
        for (int i = 0; i < kept.size(); i++) {
            loads.add(new LinkedHashMap<>());
        }
        give(top, trunk, kept, loads, new int[1]);
        for (Node n : kept) {
            Piece p = new Piece();
            p.name = n.name;
            p.parent = n == trunk ? -1 : n.up.index;
            p.half = new Vector3f(n.max).sub(n.min).mul(0.5F);
            p.drawnCentre = new Vector3f(n.min).add(n.max).mul(0.5F);
            p.centre = n.middle();
            p.turn = new Quaternionf(n.frameTurn);
            p.joint = n == trunk ? new Vector3f(p.centre) : n.joint;
            p.drawn = new ModelPart(List.of(), loads.get(n.index));
            p.drawn.setInitialPose(PartPose.ZERO);
            out.add(p);
        }
        return out;
    }

    // ---------------------------------------------------------------- reading the model

    private static void read(String name, ModelPart part, Node parent, boolean rests, int depth) throws ReflectiveOperationException {
        if (part == null || !part.visible || depth > 24) {
            return;
        }
        Node n = new Node();
        n.name = name == null ? "" : name;
        n.parent = parent;
        n.rest = rests ? part.getInitialPose() : part.storePose();
        n.turn = new Quaternionf().rotationZYX(n.rest.zRot, n.rest.yRot, n.rest.xRot);
        n.at = new Matrix4f(parent.at).translate(n.rest.x, n.rest.y, n.rest.z).rotate(n.turn);
        n.turn = new Quaternionf(parent.turn).mul(n.turn);
        n.own = part.skipDraw ? List.of() : boxes(part);
        parent.kids.add(n);
        for (Map.Entry<String, ModelPart> e : kids(part).entrySet()) {
            read(e.getKey(), e.getValue(), n, rests, depth + 1);
        }
    }

    private static void list(Node n, List<Node> out) {
        out.add(n);
        for (Node k : n.kids) {
            list(k, out);
        }
    }

    /** a box Blockbench had to give a part of its own because it is turned: "head_r1", "cube_r12" */
    private static boolean turned(Node n) {
        return n.parent != null && !n.parent.name.isEmpty() && n.name.matches(".*_r\\d+");
    }

    private static boolean holds(Node n) {
        if (!n.own.isEmpty()) {
            return true;
        }
        for (Node k : n.kids) {
            if (turned(k) && holds(k)) {
                return true;
            }
        }
        return false;
    }

    /** the boxes of a limb: its own and those of its turned sub-pieces */
    private static void gather(Node n, List<Node> out) {
        out.add(n);
        for (Node k : n.kids) {
            if (turned(k)) {
                gather(k, out);
            }
        }
    }

    private static void box(Node n, Predicate<ModelPart.Cube> seen) {
        List<Node> from = new ArrayList<>();
        gather(n, from);
        float best = -1.0F;
        for (Node s : from) {
            float sum = 0.0F;
            for (ModelPart.Cube c : s.own) {
                if (seen.test(c)) {
                    sum += volume(c);
                }
            }
            n.material += sum;
            if (!s.own.isEmpty() && sum > best) {
                best = sum;
                n.core = s;
            }
        }
        n.frame = n.core.at;
        n.frameTurn = n.core.turn;
        Matrix4f back = new Matrix4f(n.frame).invert();
        // small bits (an ear tip, a tuft) are drawn but do not make the body bigger
        for (float least = n.material * 0.05F; n.min == null; least = -1.0F) {
            for (Node s : from) {
                Matrix4f to = new Matrix4f(back).mul(s.at);
                for (ModelPart.Cube c : s.own) {
                    if (least < 0.0F || seen.test(c) && volume(c) >= least) {
                        for (int i = 0; i < 8; i++) {
                            Vector3f v = to.transformPosition(new Vector3f((i & 1) == 0 ? c.minX : c.maxX, (i & 2) == 0 ? c.minY : c.maxY, (i & 4) == 0 ? c.minZ : c.maxZ));
                            if (n.min == null) {
                                n.min = new Vector3f(v);
                                n.max = new Vector3f(v);
                            } else {
                                n.min.min(v);
                                n.max.max(v);
                            }
                        }
                    }
                }
            }
        }
        n.size = Math.max(n.max.x - n.min.x, 1.0F) * Math.max(n.max.y - n.min.y, 1.0F) * Math.max(n.max.z - n.min.z, 1.0F);
    }

    /** thin sheets (wings, tails) count as a quarter pixel thick, so they are not nothing */
    private static float volume(ModelPart.Cube c) {
        return Math.max(c.maxX - c.minX, 0.25F) * Math.max(c.maxY - c.minY, 0.25F) * Math.max(c.maxZ - c.minZ, 0.25F);
    }

    // ---------------------------------------------------------------- what hangs on what

    private static Node above(Node n) {
        for (Node a = n.parent; a != null; a = a.parent) {
            if (a.limb) {
                return a;
            }
        }
        return null;
    }

    private static void hang(List<Node> limbs, Node trunk) {
        for (Node n : limbs) {
            Node a = above(n);
            n.up = a == null ? trunk : a;
            n.joint = n.at.transformPosition(new Vector3f());
            near(n, n);
        }
        // the model's own order runs from its top part down; where the trunk is not at the top, turn that stretch around
        Node child = trunk;
        for (Node a = above(trunk); a != null; a = above(a)) {
            a.up = child;
            a.joint = child == trunk ? trunk.at.transformPosition(new Vector3f()) : child.at.transformPosition(new Vector3f());
            near(a, child);
            child = a;
        }
        trunk.up = null;
        for (Node n : limbs) {
            n.depth = 0;
            for (Node a = n.up; a != null && n.depth < 32; a = a.up) {
                n.depth++;
            }
        }
    }

    /** a joint far away from the piece it moves (a part whose origin was left at the model's feet) goes to the piece */
    private static void near(Node n, Node box) {
        Vector3f p = new Matrix4f(box.frame).invert().transformPosition(new Vector3f(n.joint));
        Vector3f q = new Vector3f(p).max(box.min).min(box.max);
        if (p.distance(q) <= 4.0F || n.up == null) {
            return;
        }
        Node other = box == n ? n.up : n;
        Vector3f m = new Matrix4f(box.frame).invert().transformPosition(other.middle());
        n.joint = box.frame.transformPosition(m.max(box.min).min(box.max));
    }

    private static List<Node> choose(List<Node> limbs, Node trunk) {
        List<Node> kept = new ArrayList<>();
        kept.add(trunk);
        Map<String, List<Node>> families = new LinkedHashMap<>();
        for (Node n : limbs) {
            n.index = -1;
            if (n != trunk) {
                families.computeIfAbsent(n.depth + ":" + family(n), k -> new ArrayList<>()).add(n);
            }
        }
        List<List<Node>> order = new ArrayList<>(families.values());
        for (List<Node> f : order) {
            f.sort(Comparator.comparingDouble((Node n) -> -n.size));
        }
        order.sort(Comparator.comparingInt((List<Node> f) -> chains ? link(f.get(0)) : 0).thenComparingInt(f -> f.get(0).depth)
            .thenComparingDouble(f -> -f.get(0).size));
        for (List<Node> f : order) {
            int room = MAX_PIECES - kept.size();
            if (f.size() <= room) {
                kept.addAll(f);
            } else if ((f.get(0).depth == 1 || chains && link(f.get(0)) == 0) && f.size() <= 8) {
                kept.addAll(f.subList(0, room & ~1)); // as many pairs of legs as fit; the others stay stiff
            }
        }
        for (int i = 0; i < kept.size(); i++) {
            kept.get(i).index = i;
        }
        // a parent before its children
        kept.sort(Comparator.comparingInt((Node n) -> n.depth).thenComparingInt(n -> n.index));
        for (int i = 0; i < kept.size(); i++) {
            kept.get(i).index = i;
        }
        return kept;
    }

    /** the how-manieth link of its own chain a piece is: Neck1 0, Neck2 1; thigh 0, the leg below it 1 */
    private static int link(Node n) {
        int links = has(n, TRIM) || has(n, LATE) ? 2 : 0; // jaws and the like only where there is room to spare
        for (Node a = n; a.up != null; a = a.up) {
            boolean limb = has(a, LIMB) && has(a.up, LIMB);
            boolean next = (a.name.matches(".*\\d.*") || !has(a, TRUNK)) && stem(a).equals(stem(a.up));
            if (!limb && !next) {
                break;
            }
            links++;
        }
        return links;
    }

    /** the rest of a tail, a neck or a leg that got no piece of its own makes the piece it is fixed to as long as it is */
    private static void lengthen(Node n, Node trunk) {
        if (skin(n) || has(n, TRIM) || has(n, Set.of("finger", "fingers"))) {
            return;
        }
        Node a = n;
        while (a != null && a.index < 0) {
            Node b = a.parent;
            while (b != null && b.min == null) {
                b = b.parent;
            }
            if (b == null || b == trunk || !(has(a, LIMB) && has(b, LIMB) || stem(a).equals(stem(b)))) {
                return;
            }
            a = b;
        }
        if (a == null || a == trunk) {
            return;
        }
        Matrix4f to = new Matrix4f(a.frame).invert().mul(n.frame);
        for (int i = 0; i < 8; i++) {
            Vector3f v = to.transformPosition(new Vector3f((i & 1) == 0 ? n.min.x : n.max.x, (i & 2) == 0 ? n.min.y : n.max.y, (i & 4) == 0 ? n.min.z : n.max.z));
            a.min.min(v);
            a.max.max(v);
        }
    }

    private static String stem(Node n) {
        StringBuilder b = new StringBuilder();
        for (String w : words(meaning(n))) {
            if (w.length() > 1 && !SIDE.contains(w)) {
                b.append(w).append(' ');
            }
        }
        return b.toString();
    }

    /** skin, cloth, fins along the back, the feathers of a tail, toes that sit on no foot, the inside of a mouth */
    private static boolean skin(Node n) {
        Node host = above(n);
        if (has(n, SKIN)) {
            return true;
        }
        if (has(n, FIN)) {
            return has(n, SPINE) || host != null && has(host, TAIL);
        }
        if (has(n, TAIL)) {
            return has(n, Set.of("l", "r", "left", "right"));
        }
        return has(n, Set.of("toe", "toes")) && host != null && !has(host, LIMB) || has(n, SPINE) && has(n, Set.of("inner", "inside"));
    }

    private static String family(Node n) {
        if (!has(n, LIMB)) {
            return n.name;
        }
        StringBuilder b = new StringBuilder();
        for (String w : words(meaning(n))) {
            if (!SIDE.contains(w)) {
                b.append(w).append(' ');
            }
        }
        return b.toString();
    }

    // ---------------------------------------------------------------- what is drawn with which piece

    /** hands every box to the nearest piece above it, or to the trunk, placed as it is in the resting model */
    private static void give(Node n, Node owner, List<Node> kept, List<Map<String, ModelPart>> loads, int[] count) {
        Node mine = n.index >= 0 && n.limb ? n : owner;
        if (!n.own.isEmpty()) {
            ModelPart part = new ModelPart(n.own, Map.of());
            Matrix4f rel = new Matrix4f(mine.frame).invert().mul(n.at);
            Quaternionf turn = new Quaternionf(mine.frameTurn).invert().mul(n.turn);
            Vector3f where = rel.getTranslation(new Vector3f());
            Vector3f angles = angles(turn);
            PartPose pose = PartPose.offsetAndRotation(where.x, where.y, where.z, angles.x, angles.y, angles.z);
            part.setInitialPose(pose);
            part.loadPose(pose);
            loads.get(mine.index).put(n.name + "#" + count[0]++, part);
        }
        for (Node k : n.kids) {
            give(k, mine, kept, loads, count);
        }
    }

    /** the three part angles for a turn; also right for a box turned exactly a quarter, where joml's own loses its way */
    private static Vector3f angles(Quaternionf turn) {
        Matrix3f m = new Matrix3f().rotation(new Quaternionf(turn).normalize());
        float sinY = Math.max(-1.0F, Math.min(1.0F, -m.m02));
        if (Math.abs(sinY) > 0.99999F) {
            return new Vector3f(0.0F, (float) Math.copySign(Math.PI / 2, sinY), (float) Math.atan2(-m.m10, m.m11));
        }
        return new Vector3f((float) Math.atan2(m.m12, m.m22), (float) Math.asin(sinY), (float) Math.atan2(m.m01, m.m00));
    }

    // ---------------------------------------------------------------- small things

    private static boolean has(Node n, Set<String> set) {
        for (String w : words(meaning(n))) {
            if (set.contains(w)) {
                return true;
            }
        }
        return false;
    }

    /** a part called only "left_front" is one of what its group is called ("left_legs") */
    private static String meaning(Node n) {
        Node a = n;
        while (a.parent != null && !a.parent.name.isEmpty() && onlySide(a.name)) {
            a = a.parent;
        }
        return a.name;
    }

    private static boolean onlySide(String name) {
        for (String w : words(name)) {
            if (!w.isEmpty() && !SIDE.contains(w)) {
                return false;
            }
        }
        return true;
    }

    private static String[] words(String name) {
        String n = name.replaceAll("([a-z])([A-Z])", "$1_$2").toLowerCase();
        if (chains) { // "leftarm2" is an arm too
            n = n.replaceAll("(^|[^a-z])(left|right|upper|lower)(?=[a-z]{3})", "$1$2_");
        }
        return n.split("[^a-z]+");
    }

    private static boolean still(PartPose p) {
        return p == null || p.x == 0 && p.y == 0 && p.z == 0 && p.xRot == 0 && p.yRot == 0 && p.zRot == 0;
    }

    @SuppressWarnings("unchecked")
    static Map<String, ModelPart> kids(ModelPart part) throws ReflectiveOperationException {
        if (children == null) {
            Field f = ModelPart.class.getDeclaredField("children");
            f.setAccessible(true);
            children = f;
        }
        return (Map<String, ModelPart>) children.get(part);
    }

    @SuppressWarnings("unchecked")
    private static List<ModelPart.Cube> boxes(ModelPart part) throws ReflectiveOperationException {
        if (cubes == null) {
            Field f = ModelPart.class.getDeclaredField("cubes");
            f.setAccessible(true);
            cubes = f;
        }
        return (List<ModelPart.Cube>) cubes.get(part);
    }
}

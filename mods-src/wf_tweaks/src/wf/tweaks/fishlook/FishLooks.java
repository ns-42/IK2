package wf.tweaks.fishlook;

import com.mojang.blaze3d.platform.NativeImage;
import com.mojang.blaze3d.vertex.PoseStack;
import java.io.InputStream;
import java.lang.reflect.Field;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.texture.DynamicTexture;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.syncher.EntityDataAccessor;
import net.minecraft.network.syncher.SynchedEntityData;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.util.StringRepresentable;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.VariantHolder;
import net.minecraft.world.entity.animal.TropicalFish;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;
import net.neoforged.fml.ModList;

/**
 * A caught fish looks like the fish it is, on the line and in the hand.
 * Hands-On Fishing hangs a new creature on the line; many kinds come in species or colours that are only chosen when the
 * creature spawns, so the one on the line was always the first species, or any colour. Now it takes the look of the fish that
 * took the hook, and where no fish swims (Hybrid Aquatic) the species the item shows.
 */
public final class FishLooks {
    private static final String HA = "hybrid_aquatic";
    /** Vanilla's "clownfish": small body, orange, white pattern; what the tropical fish item shows. */
    private static final int TROPICAL_ITEM = 65536;
    private static final int STARFISH_RED = 0xFFEB1D4D;

    private FishLooks() {
    }

    // ---------------------------------------------------------------- the fish that took the hook

    private record Look(int fishId, EntityType<?> type, UUID uuid, List<SynchedEntityData.DataValue<?>> data) {
    }

    private static final Map<Integer, Look> SEEN = new HashMap<>();

    /** Each frame a hooked fish is in the water: how it looks, kept for when it hangs on the line. */
    public static void see(int bobber, Entity fish, int tick) {
        Look old = SEEN.get(bobber);
        if (old != null && old.fishId == fish.getId() && tick % 10 != 0) return;
        List<SynchedEntityData.DataValue<?>> own = new ArrayList<>();
        List<SynchedEntityData.DataValue<?>> all = fish.getEntityData().getNonDefaultValues();
        // 0..7 are the values every entity has (burning, air, name, pose, ...)
        if (all != null) for (SynchedEntityData.DataValue<?> v : all) if (v.id() >= 8) own.add(v);
        if (old == null && SEEN.size() >= 16) SEEN.clear();
        SEEN.put(bobber, new Look(fish.getId(), fish.getType(), fish.getUUID(), own));
    }

    /** The one that now hangs on the line of this bobber. */
    public static void like(int bobber, Entity hung) {
        if (hung == null) return;
        Look look = SEEN.get(bobber);
        if (look == null || look.type != hung.getType()) return;
        try {
            hung.setUUID(look.uuid);
            if (!look.data.isEmpty()) hung.getEntityData().assignValues(look.data);
        } catch (Throwable t) {
            say("the look of the hooked " + name(hung) + " could not be taken over", t);
        }
    }

    public static void forget(Level level) {
        if (level == null) SEEN.clear();
        if (!HELD.isEmpty() && (level == null || HELD.values().iterator().next().level() != level)) HELD.clear();
    }

    // ---------------------------------------------------------------- the species the item shows

    /** Hybrid Aquatic's sheepshead wrasse: the creature is called "wrasse". */
    public static EntityType<?> typeOf(Item item) {
        ResourceLocation id = BuiltInRegistries.ITEM.getKey(item);
        if (!HA.equals(id.getNamespace()) || !"sheepshead_wrasse".equals(id.getPath())) return null;
        return BuiltInRegistries.ENTITY_TYPE.getOptional(ResourceLocation.fromNamespaceAndPath(HA, "wrasse")).orElse(null);
    }

    /** As the mod makes its own: in water, or it would lie and flap. */
    public static Entity make(Item item, Level level) {
        EntityType<?> type = typeOf(item);
        Entity fish = type == null ? null : type.create(level);
        if (fish == null) return null;
        try {
            Field f = Entity.class.getDeclaredField("wasTouchingWater");
            f.setAccessible(true);
            f.setBoolean(fish, true);
        } catch (Throwable t) {
            say("no water for " + name(fish), t);
        }
        return fish;
    }

    public static void dress(Entity fish, Item item) {
        if (fish == null) return;
        try {
            if (fish instanceof TropicalFish) {
                set(fish, TropicalFish.class, "DATA_ID_TYPE_VARIANT", TROPICAL_ITEM);
                return;
            }
            ResourceLocation id = BuiltInRegistries.ITEM.getKey(item);
            if (!HA.equals(id.getNamespace())) return;
            switch (id.getPath()) {
                case "ratfish" -> colour(fish, "ratfish_brown.png");
                case "trevally" -> colour(fish, "pilotfish_white.png");
                case "raw_shrimp" -> colour(fish, "shrimp_red.png");
                case "starfish" -> {
                    species(fish, "medium");
                    fish.getClass().getMethod("setStarfishColor", int.class).invoke(fish, STARFISH_RED);
                    fish.getClass().getMethod("setOverlayColor", int.class).invoke(fish, STARFISH_RED);
                    colour(fish, "starfish_medium.png");
                }
                default -> {
                }
            }
        } catch (Throwable t) {
            say("no species for " + name(fish), t);
        }
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    private static void species(Entity fish, String wanted) {
        if (!(fish instanceof VariantHolder holder)) return;
        Object now = holder.getVariant();
        if (!(now instanceof Enum<?> e)) return;
        for (Object o : e.getDeclaringClass().getEnumConstants()) {
            if (o instanceof StringRepresentable s && wanted.equals(s.getSerializedName())) {
                holder.setVariant(o);
                return;
            }
        }
    }

    /** These take their colour from the creature's number, so a number with the wanted colour is looked for. */
    private static void colour(Entity fish, String file) {
        EntityRenderer<? super Entity> renderer = Minecraft.getInstance().getEntityRenderDispatcher().getRenderer(fish);
        if (renderer == null) return;
        for (int i = 0; i < 256; i++) {
            fish.setUUID(new UUID(0x7766L, i));
            if (renderer.getTextureLocation(fish).getPath().endsWith("/" + file)) return;
        }
    }

    @SuppressWarnings("unchecked")
    private static void set(Entity fish, Class<?> owner, String field, int value) throws ReflectiveOperationException {
        Field f = owner.getDeclaredField(field);
        f.setAccessible(true);
        fish.getEntityData().set((EntityDataAccessor<Integer>) f.get(null), value);
    }

    // ---------------------------------------------------------------- in the hand, on a plaque, in an aquarium

    private static final Map<Item, Entity> HELD = new HashMap<>();
    private static boolean heldFails;

    /** How far up (in sixteenths) the add-on for Starcatcher has the fish in the hand; 0 = its model is the right species. */
    private static float lift(Item item) {
        ResourceLocation id = BuiltInRegistries.ITEM.getKey(item);
        if (!HA.equals(id.getNamespace())) return 0.0F;
        return switch (id.getPath()) {
            case "clownfish" -> 6.0F;
            case "goldfish" -> 8.9F;
            case "tuna" -> 6.2F;
            default -> 0.0F;
        };
    }

    /**
     * Clownfish, goldfish and tuna in the hand were the orange skunk, the common goldfish and the bluefin, while the item and
     * the one on the line are the striped one, the fantail and the yellowfin: draws that creature in the same place.
     */
    public static boolean held(Item item, MultiBufferSource buffers, PoseStack pose, int light, float swim,
                               java.util.function.BiFunction<Item, Level, Entity> make) {
        float lift = heldFails ? 0.0F : lift(item);
        Level level = Minecraft.getInstance().level;
        if (lift == 0.0F || level == null) return false;
        boolean pushed = false;
        try {
            Entity fish = HELD.get(item);
            if (fish == null || fish.level() != level) {
                if (fish != null) HELD.clear();
                fish = make.apply(item, level);
                if (fish == null) return false;
                face(fish);
                HELD.put(item, fish);
            }
            EntityRenderer<? super Entity> renderer = Minecraft.getInstance().getEntityRenderDispatcher().getRenderer(fish);
            if (renderer == null) return false;
            float time = Math.max(0.0F, swim);
            fish.tickCount = (int) time;
            pose.pushPose();
            pushed = true;
            // from the space of a fish model (24 sixteenths down, upside down) to that of a creature that looks north
            pose.translate(0.0F, 1.5F - lift / 16.0F, 0.0F);
            pose.scale(-1.0F, -1.0F, 1.0F);
            renderer.render(fish, 180.0F, time - (int) time, pose, buffers, light);
            return true;
        } catch (Throwable t) {
            heldFails = true;
            say("fish in the hand stay as they were", t);
            return true;
        } finally {
            if (pushed) pose.popPose();
        }
    }

    private static void face(Entity fish) {
        fish.setYRot(180.0F);
        fish.yRotO = 180.0F;
        fish.setXRot(0.0F);
        fish.xRotO = 0.0F;
        if (fish instanceof LivingEntity living) {
            living.yBodyRot = 180.0F;
            living.yBodyRotO = 180.0F;
            living.yHeadRot = 180.0F;
            living.yHeadRotO = 180.0F;
        }
    }

    // ---------------------------------------------------------------- skins

    private static final Map<Item, ResourceLocation> SKINS = new HashMap<>();
    private static final ResourceLocation NONE = ResourceLocation.fromNamespaceAndPath("wf_tweaks", "none");

    /**
     * Starcatcher and its add-on for Hybrid Aquatic both have a "sea_bass" and a "stonefish" skin in the same place, so one of
     * the two fish always wore the other's. Each gets its own; the ratfish and the surgeonfish get that of the one on the line.
     */
    public static ResourceLocation skin(Item item) {
        ResourceLocation found = SKINS.computeIfAbsent(item, FishLooks::findSkin);
        return found == NONE ? null : found;
    }

    private static ResourceLocation findSkin(Item item) {
        ResourceLocation id = BuiltInRegistries.ITEM.getKey(item);
        if (HA.equals(id.getNamespace())) {
            String file = switch (id.getPath()) {
                case "sea_bass" -> "sea_bass/sea_bass";
                case "stonefish" -> "stonefish/stonefish";
                case "ratfish" -> "ratfish/ratfish_brown";
                case "surgeonfish" -> "surgeonfish/surgeonfish_blue_tang";
                default -> null;
            };
            if (file == null) return NONE;
            ResourceLocation at = ResourceLocation.fromNamespaceAndPath(HA, "textures/entity/fish/" + file + ".png");
            return Minecraft.getInstance().getResourceManager().getResource(at).isPresent() ? at : NONE;
        }
        if ("starcatcher".equals(id.getNamespace()) && (id.getPath().equals("sea_bass") || id.getPath().equals("stonefish"))) {
            try {
                Path file = ModList.get().getModFileById("starcatcher").getFile()
                    .findResource("assets", "starcatcher", "textures", "entity", "fishes", id.getPath() + ".png");
                try (InputStream in = Files.newInputStream(file)) {
                    ResourceLocation at = ResourceLocation.fromNamespaceAndPath("wf_tweaks", "fishes/starcatcher_" + id.getPath());
                    Minecraft.getInstance().getTextureManager().register(at, new DynamicTexture(NativeImage.read(in)));
                    return at;
                }
            } catch (Throwable t) {
                say("no own skin for " + id, t);
            }
        }
        return NONE;
    }

    private static String name(Entity fish) {
        return String.valueOf(BuiltInRegistries.ENTITY_TYPE.getKey(fish.getType()));
    }

    private static final java.util.Set<String> SAID = new java.util.HashSet<>();

    private static void say(String what, Throwable t) {
        if (SAID.add(what)) System.out.println("[wf_tweaks] caught fish: " + what + " (" + t + ")");
    }
}

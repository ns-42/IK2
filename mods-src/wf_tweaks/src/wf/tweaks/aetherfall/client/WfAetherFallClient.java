package wf.tweaks.aetherfall.client;

import java.lang.reflect.Method;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import net.minecraft.client.Minecraft;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.Property;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.VoxelShape;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import wf.tweaks.perf.WfPerf;

/**
 * Falling out of the Aether, the client's side. The server-side recorder (WfAetherFall) showed that a few ticks after the
 * hand-over to the top of the sky of the world below, the client's own movement packet says "on the ground", although
 * the saved world has only air up there. This looks, on the client, at what the player is standing on at that moment:
 * blocks, entities, the world border and Sable sub-levels. It only looks and writes to the log; it changes nothing.
 *
 * Active for 400 ticks after the client's world changes, while the player is in the top 16 blocks of the world, and
 * then only when he is reported on the ground, or collides below, or stops dead in a fall. At most four blocks of text
 * per change of world. aetherFall=off in config/wf_perf.properties turns it off.
 */
@EventBusSubscriber(modid = "wf_tweaks", value = Dist.CLIENT)
public final class WfAetherFallClient {
    private static final int WINDOW = 400;
    private static final int TOP = 16;
    private static final int MAX_BLOCKS = 4;
    private static final int GAP = 5;
    private static final int MAX_LIST = 12;

    private static ResourceKey<Level> lastDim;
    private static String cameFrom = "nothing";
    private static int age = WINDOW + 1;
    private static int blocks;
    private static int lastBlockAge;
    private static boolean arrivalNoted;
    private static double lastDy;
    private static boolean sableErrorShown;

    private WfAetherFallClient() {
    }

    @SubscribeEvent
    public static void tick(ClientTickEvent.Post e) {
        try {
            Minecraft mc = Minecraft.getInstance();
            ClientLevel level = mc.level;
            LocalPlayer player = mc.player;
            if (level == null || player == null) {
                lastDim = null;
                return;
            }
            ResourceKey<Level> dim = level.dimension();
            if (dim != lastDim) {
                cameFrom = lastDim == null ? "nothing (joined)" : lastDim.location().toString();
                lastDim = dim;
                age = 0;
                blocks = 0;
                lastBlockAge = -GAP;
                arrivalNoted = false;
                lastDy = 0.0;
            } else if (age <= WINDOW) {
                age++;
            }
            if (age > WINDOW || WfPerf.aetherFall == 0) {
                return;
            }
            double dy = player.getDeltaMovement().y;
            double before = lastDy;
            lastDy = dy;
            int top = level.getMaxBuildHeight();
            if (player.getY() < top - TOP) {
                return;
            }
            if (!arrivalNoted) {
                arrivalNoted = true;
                System.out.println("[wf_tweaks] aether fall (client): in " + dim.location() + " (came from " + cameFrom + ") near the top of the world ("
                    + top + ") at " + at(player.position()) + ", " + age + " ticks after the change; chunk here " + chunk(level, player)
                    + ", screen " + (mc.screen == null ? "none" : mc.screen.getClass().getName()));
            }
            boolean stopped = before < -0.3 && Math.abs(dy) < 0.05;
            if (!(player.onGround() || player.verticalCollisionBelow || stopped)) {
                return;
            }
            if (blocks >= MAX_BLOCKS || age - lastBlockAge < GAP) {
                return;
            }
            blocks++;
            lastBlockAge = age;
            String why = (player.onGround() ? "onGround " : "") + (player.verticalCollisionBelow ? "collidesBelow " : "")
                + (stopped ? "stoppedDead(" + num(before) + "->" + num(dy) + ") " : "");
            System.out.println(block(mc, level, player, dim, top, why.trim()));
        } catch (Throwable t) {
            // a helper only: never in the way of the game
        }
    }

    private static String block(Minecraft mc, ClientLevel level, LocalPlayer player, ResourceKey<Level> dim, int top, String why) {
        StringBuilder b = new StringBuilder("[wf_tweaks] aether fall (client): STANDING ON SOMETHING near the top of the world [").append(why).append("]\n");
        AABB box = player.getBoundingBox();
        try {
            b.append("    in ").append(dim.location()).append(" (came from ").append(cameFrom).append("), ").append(age)
                .append(" ticks after the change, top of the world ").append(top).append('\n');
            b.append("    player at ").append(at(player.position())).append(", box ").append(box(box))
                .append(", onGround ").append(player.onGround())
                .append(", collides below ").append(player.verticalCollisionBelow)
                .append(", vertical ").append(player.verticalCollision)
                .append(", horizontal ").append(player.horizontalCollision)
                .append(", speed ").append(at(player.getDeltaMovement())).append('\n');
            b.append("    fallDistance ").append(num(player.fallDistance))
                .append(", noPhysics ").append(player.noPhysics)
                .append(", flying ").append(player.getAbilities().flying)
                .append(", age of player ").append(player.tickCount)
                .append(", supporting block ").append(player.mainSupportingBlockPos.isPresent() ? pos(player.mainSupportingBlockPos.get()) : "none")
                .append(", on-pos ").append(pos(player.getOnPos()))
                .append(", screen ").append(mc.screen == null ? "none" : mc.screen.getClass().getName()).append('\n');
            Entity vehicle = player.getVehicle();
            b.append("    vehicle ").append(vehicle == null ? "none" : entity(vehicle))
                .append("; chunk here ").append(chunk(level, player)).append('\n');
        } catch (Throwable t) {
            b.append("    (player state failed: ").append(t).append(")\n");
        }
        try {
            BlockPos feet = player.blockPosition();
            for (int i = 0; i <= 3; i++) {
                BlockPos p = feet.below(i);
                BlockState s = level.getBlockState(p);
                b.append("    block ").append(i == 0 ? "at the feet " : i + " below ").append(pos(p)).append(": ").append(state(s));
                VoxelShape shape = s.getCollisionShape(level, p, CollisionContext.of(player));
                if (!shape.isEmpty()) {
                    b.append(", collision ").append(box(shape.bounds().move(p.getX(), p.getY(), p.getZ())));
                }
                b.append('\n');
            }
        } catch (Throwable t) {
            b.append("    (blocks failed: ").append(t).append(")\n");
        }
        AABB under = box.move(0.0, -0.5, 0.0);
        try {
            int n = 0;
            for (VoxelShape shape : level.getBlockCollisions(player, under)) {
                if (n < MAX_LIST) {
                    b.append("    block collision under the player: ").append(shape.isEmpty() ? "empty" : box(shape.bounds())).append('\n');
                }
                n++;
            }
            b.append("    block collisions under the player (box moved down 0.5): ").append(n).append('\n');
        } catch (Throwable t) {
            b.append("    (block collisions failed: ").append(t).append(")\n");
        }
        try {
            List<VoxelShape> shapes = level.getEntityCollisions(player, under);
            for (int i = 0; i < shapes.size() && i < MAX_LIST; i++) {
                VoxelShape shape = shapes.get(i);
                b.append("    entity collision under the player: ").append(shape.isEmpty() ? "empty" : box(shape.bounds())).append('\n');
            }
            b.append("    entity collisions under the player: ").append(shapes.size()).append('\n');
        } catch (Throwable t) {
            b.append("    (entity collisions failed: ").append(t).append(")\n");
        }
        try {
            b.append("    free of any collision half a block down: ").append(level.noCollision(player, under))
                .append(", here: ").append(level.noCollision(player, box)).append('\n');
        } catch (Throwable t) {
            b.append("    (collision test failed: ").append(t).append(")\n");
        }
        try {
            List<Entity> near = level.getEntities(player, box.inflate(1.5));
            for (int i = 0; i < near.size() && i < MAX_LIST; i++) {
                Entity en = near.get(i);
                b.append("    entity near: ").append(entity(en))
                    .append(", can be collided with ").append(en.canBeCollidedWith())
                    .append(", pickable ").append(en.isPickable()).append('\n');
            }
            b.append("    entities within 1.5 blocks: ").append(near.size()).append('\n');
        } catch (Throwable t) {
            b.append("    (entities failed: ").append(t).append(")\n");
        }
        try {
            b.append("    world border: box inside ").append(level.getWorldBorder().isWithinBounds(box))
                .append(", distance ").append(num(level.getWorldBorder().getDistanceToBorder(player))).append('\n');
        } catch (Throwable t) {
            b.append("    (world border failed: ").append(t).append(")\n");
        }
        sable(b, level, box);
        return b.toString();
    }

    /** Sable's sub-levels near the player, by reflection only, so nothing here needs Sable to be there. */
    private static void sable(StringBuilder b, Level level, AABB box) {
        try {
            Class<?> containerType;
            try {
                containerType = Class.forName("dev.ryanhcode.sable.api.sublevel.SubLevelContainer");
            } catch (ClassNotFoundException none) {
                return;
            }
            Object container = containerType.getMethod("getContainer", Level.class).invoke(null, level);
            if (container == null) {
                b.append("    sable: this world has no sub-level container\n");
                return;
            }
            List<?> all = (List<?>) containerType.getMethod("getAllSubLevels").invoke(container);
            Class<?> subLevelType = Class.forName("dev.ryanhcode.sable.sublevel.SubLevel");
            Method bounds = subLevelType.getMethod("boundingBox");
            Method name = subLevelType.getMethod("getName");
            Method id = subLevelType.getMethod("getUniqueId");
            Method removed = subLevelType.getMethod("isRemoved");
            Method toMojang = Class.forName("dev.ryanhcode.sable.companion.math.BoundingBox3dc").getMethod("toMojang");
            AABB reach = box.inflate(16.0);
            int near = 0;
            int touching = 0;
            for (Object sub : all) {
                Object bb = bounds.invoke(sub);
                AABB world = bb == null ? null : (AABB) toMojang.invoke(bb);
                if (world == null || !world.intersects(reach)) {
                    continue;
                }
                near++;
                boolean touch = world.intersects(box.inflate(0.6));
                if (touch) {
                    touching++;
                }
                if (near <= MAX_LIST) {
                    b.append("    sable sub-level within 16 blocks").append(touch ? " (TOUCHING the player's box)" : "").append(": ")
                        .append(sub.getClass().getSimpleName()).append(' ').append(id.invoke(sub))
                        .append(" name ").append(name.invoke(sub))
                        .append(", bounds ").append(box(world))
                        .append(", removed ").append(removed.invoke(sub)).append('\n');
                }
            }
            b.append("    sable sub-levels: ").append(all.size()).append(" in this world, ").append(near).append(" within 16 blocks, ")
                .append(touching).append(" touching the player's box\n");
        } catch (Throwable t) {
            if (!sableErrorShown) {
                sableErrorShown = true;
                Throwable cause = t.getCause() == null ? t : t.getCause();
                b.append("    sable: could not list sub-levels: ").append(cause).append('\n');
            }
        }
    }

    private static String chunk(ClientLevel level, LocalPlayer player) {
        BlockPos p = player.blockPosition();
        return "loaded " + level.hasChunkAt(p) + " (chunk source " + level.getChunkSource().hasChunk(p.getX() >> 4, p.getZ() >> 4) + ")";
    }

    private static String entity(Entity en) {
        return en.getClass().getName() + " [" + BuiltInRegistries.ENTITY_TYPE.getKey(en.getType()) + "] at " + at(en.position()) + ", box " + box(en.getBoundingBox());
    }

    private static String state(BlockState s) {
        StringBuilder b = new StringBuilder(String.valueOf(BuiltInRegistries.BLOCK.getKey(s.getBlock())));
        Map<Property<?>, Comparable<?>> values = s.getValues();
        if (!values.isEmpty()) {
            b.append('[');
            boolean first = true;
            for (Map.Entry<Property<?>, Comparable<?>> v : values.entrySet()) {
                if (!first) {
                    b.append(',');
                }
                first = false;
                b.append(v.getKey().getName()).append('=').append(v.getValue());
            }
            b.append(']');
        }
        return b.toString();
    }

    private static String pos(BlockPos p) {
        return "(" + p.getX() + ", " + p.getY() + ", " + p.getZ() + ")";
    }

    private static String at(Vec3 v) {
        return "(" + num(v.x) + ", " + num(v.y) + ", " + num(v.z) + ")";
    }

    private static String box(AABB a) {
        return "[" + num(a.minX) + ", " + num(a.minY) + ", " + num(a.minZ) + " -> " + num(a.maxX) + ", " + num(a.maxY) + ", " + num(a.maxZ) + "]";
    }

    private static String num(double d) {
        return String.format(Locale.ROOT, "%.2f", d);
    }
}

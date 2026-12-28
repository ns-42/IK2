package wf.tweaks.city;

import com.mojang.serialization.MapCodec;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Holder;
import net.minecraft.core.QuartPos;
import net.minecraft.core.Vec3i;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.block.Rotation;
import net.minecraft.world.level.levelgen.Heightmap;
import net.minecraft.world.level.levelgen.structure.BoundingBox;
import net.minecraft.world.level.levelgen.structure.PoolElementStructurePiece;
import net.minecraft.world.level.levelgen.structure.Structure;
import net.minecraft.world.level.levelgen.structure.StructurePiece;
import net.minecraft.world.level.levelgen.structure.StructureType;
import net.minecraft.world.level.levelgen.structure.pieces.StructurePiecesBuilder;
import net.minecraft.world.level.levelgen.structure.pools.DimensionPadding;
import net.minecraft.world.level.levelgen.structure.pools.JigsawPlacement;
import net.minecraft.world.level.levelgen.structure.pools.StructurePoolElement;
import net.minecraft.world.level.levelgen.structure.pools.StructureTemplatePool;
import net.minecraft.world.level.levelgen.structure.pools.alias.PoolAliasLookup;
import net.minecraft.world.level.levelgen.structure.templatesystem.LiquidSettings;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplateManager;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

/** Ruined city: a cluster of Philip's Ruins buildings of one style (picked from the biome: stone-brick ruins in
 *  temperate land, sandstone in deserts, red sandstone in badlands), packed around a large centre piece with streets
 *  between them so nothing overlaps, plus one to three of Philip's dungeons whose entrance sits in the city and whose
 *  rooms run underneath it - each dungeon is kept only if none of its rooms touches a building or another dungeon.
 *  Buildings come from the template pools wf_core:ruined_city/<style>_<large|medium|small|filler>, dungeons from
 *  Philip's own jigsaw pools (wf_core adds the pools his unfinished dungeons point at). */
public class WfRuinedCity extends Structure {
    public static final MapCodec<WfRuinedCity> CODEC = Structure.simpleCodec(WfRuinedCity::new);

    public WfRuinedCity(StructureSettings settings) { super(settings); }

    @Override public StructureType<?> type() { return WfCityRegistry.RUINED_CITY.get(); }

    private static final TagKey<Biome> DESERT = TagKey.create(Registries.BIOME, ResourceLocation.parse("c:is_desert"));
    private static final TagKey<Biome> BADLANDS = TagKey.create(Registries.BIOME, ResourceLocation.parse("minecraft:is_badlands"));

    /** dungeon start pool, offset of the start piece's floor below the surface */
    private record Dungeon(String pool, int yOff, int depth) {}
    private static final Dungeon[] TEMPERATE_DUNGEONS = {
        new Dungeon("philipsruins:ancient_crypt/crypt_start", -5, 7),
        new Dungeon("philipsruins:antiquus_crypta/main", -1, 6),
        new Dungeon("philipsruins:ruin_tomb/start", -9, 3) };
    private static final Dungeon[] SAND_DUNGEONS = {
        new Dungeon("philipsruins:badlands_dungeon_one/start", -1, 3) };

    @Override
    protected Optional<GenerationStub> findGenerationPoint(GenerationContext ctx) {
        int cx = ctx.chunkPos().getMiddleBlockX(), cz = ctx.chunkPos().getMiddleBlockZ();
        CACHE.get().clear(); FLOOR.get().clear(); // heights depend on the world seed: never reuse across worlds
        int sea = ctx.chunkGenerator().getSeaLevel();
        int cy = surface(ctx, cx, cz);
        if (cy <= sea + 1 || wet(ctx, cx, cz)) return Optional.empty();
        // quick look first (cheap): 9 samples, dry and not too steep
        int lo = cy, hi = cy;
        for (int dx = -48; dx <= 48; dx += 48) for (int dz = -48; dz <= 48; dz += 48) {
            if (wet(ctx, cx + dx, cz + dz)) return Optional.empty();
            int y = surface(ctx, cx + dx, cz + dz);
            lo = Math.min(lo, y); hi = Math.max(hi, y);
        }
        if (hi - lo > 12) return Optional.empty();
        // full survey of the city disc, cheapest first and bailing out as soon as the site fails:
        // heights every 18 blocks (one noise column each), water every 36 (two columns each)
        List<Integer> hs = new ArrayList<>();
        hs.add(cy);
        for (int dx = -48; dx <= 48; dx += 48) for (int dz = -48; dz <= 48; dz += 48) hs.add(surface(ctx, cx + dx, cz + dz));
        Collections.sort(hs);
        int est = hs.get(hs.size() / 2);                       // provisional city level from the quick look
        int total = 0, far = 0;
        for (int dx = -72; dx <= 72; dx += 18) for (int dz = -72; dz <= 72; dz += 18) if (dx * dx + dz * dz <= 72 * 72) total++;
        int allowedFar = (int) (total * 0.3);
        for (int dx = -72; dx <= 72; dx += 18) for (int dz = -72; dz <= 72; dz += 18) {
            if (dx * dx + dz * dz > 72 * 72) continue;
            int h = surface(ctx, cx + dx, cz + dz);
            hs.add(h);
            if (Math.abs(h - est) > LEVEL_TOL && ++far > allowedFar) return Optional.empty();
        }
        int wetCount = 0;
        for (int dx = -72; dx <= 72; dx += 36) for (int dz = -72; dz <= 72; dz += 36) {
            if (dx * dx + dz * dz > 72 * 72) continue;
            if (wet(ctx, cx + dx, cz + dz) && ++wetCount > 1) return Optional.empty();
        }
        Collections.sort(hs);
        int base = hs.get(hs.size() / 2);
        if (base <= sea + 1) return Optional.empty();
        int near = 0;
        for (int h : hs) if (Math.abs(h - base) <= LEVEL_TOL) near++;
        if (near < hs.size() * 0.7) return Optional.empty();
        Holder<Biome> biome = ctx.biomeSource().getNoiseBiome(QuartPos.fromBlock(cx), QuartPos.fromBlock(base), QuartPos.fromBlock(cz), ctx.randomState().sampler());
        String style = biome.is(BADLANDS) ? "badlands" : biome.is(DESERT) ? "desert" : "temperate";
        BlockPos centre = new BlockPos(cx, base, cz);
        return Optional.of(new GenerationStub(centre, b -> build(b, ctx, style, centre)));
    }

    /** how far (blocks) the ground under a building may sit from the city's base level; terrain blends the rest */
    private static final int LEVEL_TOL = 4;

    /** water at this column (river, lake, swamp pool) */
    private static boolean wet(GenerationContext ctx, int x, int z) {
        return surface(ctx, x, z) > floor(ctx, x, z);
    }

    private static final ThreadLocal<java.util.HashMap<Long, Integer>> FLOOR = ThreadLocal.withInitial(java.util.HashMap::new);
    private static int floor(GenerationContext ctx, int x, int z) {
        java.util.HashMap<Long, Integer> c = FLOOR.get();
        long k = ((long) x << 32) ^ (z & 0xffffffffL);
        Integer v = c.get(k);
        if (v == null) {
            if (c.size() > 32768) c.clear();
            v = ctx.chunkGenerator().getFirstFreeHeight(x, z, Heightmap.Types.OCEAN_FLOOR_WG, ctx.heightAccessor(), ctx.randomState());
            c.put(k, v);
        }
        return v;
    }

    private static final ThreadLocal<java.util.HashMap<Long, Integer>> CACHE = ThreadLocal.withInitial(java.util.HashMap::new);
    private static int surface(GenerationContext ctx, int x, int z) {
        java.util.HashMap<Long, Integer> c = CACHE.get();
        long k = ((long) x << 32) ^ (z & 0xffffffffL);
        Integer v = c.get(k);
        if (v == null) {
            if (c.size() > 32768) c.clear();
            v = ctx.chunkGenerator().getFirstFreeHeight(x, z, Heightmap.Types.WORLD_SURFACE_WG, ctx.heightAccessor(), ctx.randomState());
            c.put(k, v);
        }
        return v;
    }

    private static Optional<Holder.Reference<StructureTemplatePool>> pool(GenerationContext ctx, String id) {
        try {
            return ctx.registryAccess().registryOrThrow(Registries.TEMPLATE_POOL)
                .getHolder(ResourceKey.create(Registries.TEMPLATE_POOL, ResourceLocation.parse(id)));
        } catch (Throwable t) { return Optional.empty(); }
    }

    private static boolean overlaps(List<BoundingBox> boxes, BoundingBox b) {
        for (BoundingBox o : boxes) if (o.intersects(b)) return true;
        return false;
    }

    private static BoundingBox flat(BoundingBox b, int margin) {
        return new BoundingBox(b.minX() - margin, -10000, b.minZ() - margin, b.maxX() + margin, 10000, b.maxZ() + margin);
    }

    private void build(StructurePiecesBuilder out, GenerationContext ctx, String style, BlockPos centre) {
        RandomSource rand = ctx.random();
        StructureTemplateManager mgr = ctx.structureTemplateManager();
        List<BoundingBox> footprints = new ArrayList<>(); // surface plots incl. streets
        List<BoundingBox> solids = new ArrayList<>();     // every placed piece, 3D
        int radius = 60 + rand.nextInt(16);

        footprints.add(new BoundingBox(centre.getX() - 14, -10000, centre.getZ() - 14, centre.getX() + 14, 10000, centre.getZ() + 14));
        // 1. dungeons: entrance inside the city, rooms underneath, no overlaps
        List<Dungeon> dungeons = new ArrayList<>(List.of("temperate".equals(style) ? TEMPERATE_DUNGEONS : SAND_DUNGEONS));
        Collections.shuffle(dungeons, new java.util.Random(rand.nextLong()));
        int wanted = Math.min(dungeons.size(), 2 + rand.nextInt(2));
        int placedDungeons = 0;
        List<StructurePiece> dungeonPieces = new ArrayList<>();
        for (Dungeon d : dungeons) {
            if (placedDungeons >= wanted) break;
            Optional<Holder.Reference<StructureTemplatePool>> p = pool(ctx, d.pool());
            if (p.isEmpty()) continue;
            for (int attempt = 0; attempt < 4; attempt++) {
                double ang = rand.nextDouble() * Math.PI * 2, dist = radius * (0.35 + rand.nextDouble() * 0.4);
                int x = centre.getX() + (int) (Math.cos(ang) * dist), z = centre.getZ() + (int) (Math.sin(ang) * dist);
                if (!levelGround(ctx, x - 4, z - 4, 9, 9, centre.getY())) continue;
                int y = centre.getY() + d.yOff();
                List<StructurePiece> pieces;
                try {
                    Optional<GenerationStub> stub = JigsawPlacement.addPieces(ctx, p.get(), Optional.empty(), d.depth(), new BlockPos(x, y, z),
                        false, Optional.empty(), 96, PoolAliasLookup.EMPTY, DimensionPadding.ZERO, LiquidSettings.APPLY_WATERLOGGING);
                    if (stub.isEmpty()) continue;
                    pieces = stub.get().getPiecesBuilder().build().pieces();
                } catch (Throwable t) { continue; }
                if (pieces.isEmpty()) continue;
                boolean bad = false;
                List<BoundingBox> mine = new ArrayList<>();
                for (StructurePiece sp : pieces) {
                    BoundingBox bb = sp.getBoundingBox().inflatedBy(1);
                    if (overlaps(solids, bb)) { bad = true; break; }
                    mine.add(bb);
                }
                BoundingBox entrance = flat(pieces.get(0).getBoundingBox(), 3);
                if (bad || overlaps(footprints, entrance)) continue;
                for (StructurePiece sp : pieces) dungeonPieces.add(levelled(sp, mgr, centre.getY()));
                solids.addAll(mine);
                footprints.add(entrance);
                placedDungeons++;
                break;
            }
        }

        // 2. buildings: big centre piece, then rings of smaller ones with streets between
        footprints.remove(0);
        if (!place(out, ctx, mgr, rand, style + "_large", centre.getX(), centre.getZ(), centre.getY(), 3, footprints, solids)) {
            place(out, ctx, mgr, rand, style + "_medium", centre.getX(), centre.getZ(), centre.getY(), 3, footprints, solids);
        }
        for (StructurePiece sp : dungeonPieces) out.addPiece(sp);
        // keep the four avenues (5 wide incl. kerbs) clear of buildings
        int cx = centre.getX(), cz = centre.getZ();
        footprints.add(new BoundingBox(cx - 2, -10000, cz - radius - 8, cx + 2, 10000, cz + radius + 8));
        footprints.add(new BoundingBox(cx - radius - 8, -10000, cz - 2, cx + radius + 8, 10000, cz + 2));
        int count = 1, max = 45 + rand.nextInt(20);
        for (int attempt = 0; attempt < 520 && count < max; attempt++) {
            double r = radius * Math.sqrt(rand.nextDouble()), ang = rand.nextDouble() * Math.PI * 2;
            int x = centre.getX() + (int) (Math.cos(ang) * r), z = centre.getZ() + (int) (Math.sin(ang) * r);
            double f = r / radius; int roll = rand.nextInt(100);
            String size = f < 0.45 ? (roll < 40 ? "large" : roll < 85 ? "medium" : "small")
                        : f < 0.75 ? (roll < 15 ? "large" : roll < 65 ? "medium" : "small")
                        : (roll < 35 ? "medium" : roll < 85 ? "small" : "filler");
            int margin = "filler".equals(size) ? 1 : 2;
            if (place(out, ctx, mgr, rand, style + "_" + size, x, z, centre.getY(), margin, footprints, solids)) count++;
        }
    }

    /**
     * A dungeon piece that reaches the surface (a tomb entrance, a half-sunk crypt room) starts below the city's floor. The terrain
     * adaptation levels the ground to "piece floor + ground level delta", so with the template's own delta it dug a pit down to the
     * dungeon's floor around the entrance and left the neighbouring ruins standing on pillars (seen 2026-12-28). Such a piece is
     * re-made with the city's ground as its ground level, and without its junctions (they level terrain at dungeon depth too).
     * Pieces wholly under the floor stay as they are: BeardDungeonMixin leaves them out of the adaptation.
     */
    private static StructurePiece levelled(StructurePiece sp, StructureTemplateManager mgr, int base) {
        if (!(sp instanceof PoolElementStructurePiece p)) return sp;
        BoundingBox b = p.getBoundingBox();
        if (b.maxY() < base - 1) return sp;
        int want = base + 1 - b.minY();
        if (want <= p.getGroundLevelDelta()) return sp;
        return new PoolElementStructurePiece(mgr, p.getElement(), p.getPosition(), want, p.getRotation(), b, LiquidSettings.APPLY_WATERLOGGING);
    }

    /** a dungeon room under the city: not the centre building and wholly below its floor */
    public static boolean isBuried(net.minecraft.world.level.levelgen.structure.StructureStart start, StructurePiece piece) {
        java.util.List<StructurePiece> ps = start.getPieces();
        if (ps.isEmpty() || ps.get(0) == piece) return false;
        return piece.getBoundingBox().maxY() < ps.get(0).getBoundingBox().minY() - 1;
    }

    // ---- city extent, used by the street pass and the no-trees hook ----

    /** surface pieces of a city (not the buried dungeons) */
    private static List<BoundingBox> surfaceBoxes(List<StructurePiece> ps) {
        List<BoundingBox> out = new ArrayList<>();
        if (ps.isEmpty()) return out;
        int floor = ps.get(0).getBoundingBox().minY() - 1;
        for (StructurePiece p : ps) if (p.getBoundingBox().maxY() >= floor) out.add(p.getBoundingBox());
        return out;
    }

    /** horizontal centre and built-up radius of a city */
    private static int[] extent(List<BoundingBox> boxes) {
        BoundingBox c = boxes.get(0);
        int cx = (c.minX() + c.maxX()) / 2, cz = (c.minZ() + c.maxZ()) / 2, r = 0;
        for (BoundingBox b : boxes) {
            int dx = Math.max(Math.abs(b.minX() - cx), Math.abs(b.maxX() - cx));
            int dz = Math.max(Math.abs(b.minZ() - cz), Math.abs(b.maxZ() - cz));
            r = Math.max(r, (int) Math.sqrt((double) dx * dx + (double) dz * dz));
        }
        return new int[]{cx, cz, r};
    }

    private static final ThreadLocal<long[]> IN_CITY = ThreadLocal.withInitial(() -> new long[]{Long.MIN_VALUE, 0});

    /** true if this chunk lies in a ruined city's built-up area (cached per thread for the chunk being decorated) */
    public static boolean chunkInCity(net.minecraft.world.level.StructureManager sm, net.minecraft.world.level.ChunkPos cp) {
        long[] c = IN_CITY.get();
        if (c[0] == cp.toLong()) return c[1] != 0;
        boolean in = false;
        for (net.minecraft.world.level.levelgen.structure.StructureStart st : sm.startsForStructure(cp, s -> s instanceof WfRuinedCity)) {
            List<BoundingBox> boxes = surfaceBoxes(st.getPieces());
            if (boxes.isEmpty()) continue;
            int[] e = extent(boxes);
            double dx = cp.getMiddleBlockX() - e[0], dz = cp.getMiddleBlockZ() - e[1];
            if (dx * dx + dz * dz <= (double) (e[2] + 6) * (e[2] + 6)) { in = true; break; }
        }
        c[0] = cp.toLong(); c[1] = in ? 1 : 0;
        return in;
    }

    private static final String[] TREE_WORDS = {"tree", "forest", "huge_", "bamboo", "fallen", "_log", "mega_"};

    /** a biome feature that grows trees (by placed-feature name, or a plain tree feature) */
    public static boolean isTreeFeature(net.minecraft.world.level.WorldGenLevel level, net.minecraft.world.level.levelgen.placement.PlacedFeature pf) {
        if (pf.feature().value().feature() instanceof net.minecraft.world.level.levelgen.feature.TreeFeature) return true;
        ResourceLocation id = level.registryAccess().registryOrThrow(Registries.PLACED_FEATURE).getKey(pf);
        if (id == null) return false;
        String path = id.getPath();
        for (String w : TREE_WORDS) if (path.contains(w)) return true;
        return false;
    }

    /** worn paving on the ground around the buildings and in a plaza by the centre building: stone in temperate land,
     *  sandstone in deserts, red sandstone in badlands, about half the ground covered so it reads as an old street */
    private static void paveStreets(net.minecraft.world.level.WorldGenLevel level, BoundingBox chunkBox, List<StructurePiece> ps) {
        List<BoundingBox> boxes = surfaceBoxes(ps);
        if (boxes.isEmpty()) return;
        int[] e = extent(boxes);
        BoundingBox centre = boxes.get(0);
        Holder<Biome> biome = level.getBiome(new BlockPos(e[0], centre.minY(), e[1]));
        net.minecraft.world.level.block.state.BlockState[] mix = biome.is(BADLANDS) ? BADLANDS_PAVING : biome.is(DESERT) ? DESERT_PAVING : TEMPERATE_PAVING;
        long r2 = (long) (e[2] + 4) * (e[2] + 4);
        for (int x = chunkBox.minX(); x <= chunkBox.maxX(); x++) for (int z = chunkBox.minZ(); z <= chunkBox.maxZ(); z++) {
            long dx = x - e[0], dz = z - e[1];
            if (dx * dx + dz * dz > r2) continue;
            int near = Integer.MAX_VALUE;
            boolean inside = false;
            for (BoundingBox b : boxes) {
                int ox = Math.max(Math.max(b.minX() - x, x - b.maxX()), 0), oz = Math.max(Math.max(b.minZ() - z, z - b.maxZ()), 0);
                if (ox == 0 && oz == 0) { inside = true; break; }
                near = Math.min(near, Math.max(ox, oz));
            }
            if (inside) continue;
            int pc = Math.max(Math.max(centre.minX() - x, x - centre.maxX()), Math.max(centre.minZ() - z, z - centre.maxZ()));
            boolean plaza = pc <= 6;
            // four avenues, 3 wide, from the plaza out to the edge of the city
            boolean avenue = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
            if (near > 2 && !plaza && !avenue) continue;
            int h = (int) (mix3(x, z) % 100);
            if (h >= (plaza ? 70 : avenue ? 65 : 55)) continue; // worn: bare ground shows through
            int y = level.getHeight(Heightmap.Types.WORLD_SURFACE_WG, x, z) - 1;
            BlockPos pos = new BlockPos(x, y, z);
            if (!PAVEABLE.contains(level.getBlockState(pos).getBlock())) continue;
            if (!level.getBlockState(pos.above()).isAir()) continue;
            level.setBlock(pos, mix[(int) (mix3(z, x) % mix.length)], 2);
        }
    }

    private static long mix3(int x, int z) {
        long h = x * 0x9E3779B97F4A7C15L ^ z * 0xC2B2AE3D27D4EB4FL;
        h ^= h >>> 29; h *= 0xBF58476D1CE4E5B9L; h ^= h >>> 32;
        return h & Long.MAX_VALUE;
    }

    private static final java.util.Set<net.minecraft.world.level.block.Block> PAVEABLE = java.util.Set.of(
        net.minecraft.world.level.block.Blocks.GRASS_BLOCK, net.minecraft.world.level.block.Blocks.DIRT,
        net.minecraft.world.level.block.Blocks.COARSE_DIRT, net.minecraft.world.level.block.Blocks.PODZOL,
        net.minecraft.world.level.block.Blocks.MYCELIUM, net.minecraft.world.level.block.Blocks.ROOTED_DIRT,
        net.minecraft.world.level.block.Blocks.SAND, net.minecraft.world.level.block.Blocks.RED_SAND,
        net.minecraft.world.level.block.Blocks.GRAVEL, net.minecraft.world.level.block.Blocks.TERRACOTTA,
        net.minecraft.world.level.block.Blocks.MUD, net.minecraft.world.level.block.Blocks.SNOW_BLOCK);

    private static net.minecraft.world.level.block.state.BlockState b(net.minecraft.world.level.block.Block bl) { return bl.defaultBlockState(); }
    private static final net.minecraft.world.level.block.state.BlockState[] TEMPERATE_PAVING = {
        b(net.minecraft.world.level.block.Blocks.COBBLESTONE), b(net.minecraft.world.level.block.Blocks.COBBLESTONE),
        b(net.minecraft.world.level.block.Blocks.MOSSY_COBBLESTONE), b(net.minecraft.world.level.block.Blocks.MOSSY_COBBLESTONE),
        b(net.minecraft.world.level.block.Blocks.GRAVEL), b(net.minecraft.world.level.block.Blocks.COARSE_DIRT),
        b(net.minecraft.world.level.block.Blocks.DIRT_PATH), b(net.minecraft.world.level.block.Blocks.CRACKED_STONE_BRICKS)};
    private static final net.minecraft.world.level.block.state.BlockState[] DESERT_PAVING = {
        b(net.minecraft.world.level.block.Blocks.SANDSTONE), b(net.minecraft.world.level.block.Blocks.SANDSTONE),
        b(net.minecraft.world.level.block.Blocks.CUT_SANDSTONE), b(net.minecraft.world.level.block.Blocks.SMOOTH_SANDSTONE),
        b(net.minecraft.world.level.block.Blocks.GRAVEL), b(net.minecraft.world.level.block.Blocks.SMOOTH_SANDSTONE)};
    private static final net.minecraft.world.level.block.state.BlockState[] BADLANDS_PAVING = {
        b(net.minecraft.world.level.block.Blocks.RED_SANDSTONE), b(net.minecraft.world.level.block.Blocks.RED_SANDSTONE),
        b(net.minecraft.world.level.block.Blocks.CUT_RED_SANDSTONE), b(net.minecraft.world.level.block.Blocks.SMOOTH_RED_SANDSTONE),
        b(net.minecraft.world.level.block.Blocks.TERRACOTTA), b(net.minecraft.world.level.block.Blocks.COARSE_DIRT)};

    private static final String[] NAME_A = {"Ald", "Bran", "Cor", "Dun", "Ever", "Fal", "Gal", "Har", "Ives", "Kel", "Lor", "Mor", "Nor",
        "Oak", "Pen", "Quen", "Rav", "Sal", "Thorn", "Ul", "Val", "Wyn", "Ash", "Black", "Grey", "Stone", "Iron", "Cold", "Elder", "Hollow"};
    private static final String[] NAME_B = {"mere", "wick", "ford", "hold", "gate", "moor", "stead", "haven", "crest", "fall", "vale", "watch",
        "keep", "barrow", "reach", "hollow", "march", "bury", "cairn", "spire"};
    private static final String[] NAME_P = {"Ruins of", "Fallen", "Lost", "Old", "Broken", "Ruins of"};

    public static String cityName(long seed) {
        java.util.Random r = new java.util.Random(seed * 0x9E3779B97F4A7C15L);
        String n = NAME_A[r.nextInt(NAME_A.length)] + NAME_B[r.nextInt(NAME_B.length)];
        return NAME_P[r.nextInt(NAME_P.length)] + "|" + n;
    }

    /** name sign for the Areas mod ("[Area] radius" + name), on the street south of the centre building */
    @Override
    public void afterPlace(net.minecraft.world.level.WorldGenLevel level, net.minecraft.world.level.StructureManager sm,
                           net.minecraft.world.level.chunk.ChunkGenerator gen, RandomSource r, BoundingBox chunkBox,
                           net.minecraft.world.level.ChunkPos cp, net.minecraft.world.level.levelgen.structure.pieces.PiecesContainer pieces) {
        try { paveStreets(level, chunkBox, pieces.pieces()); } catch (Throwable t) { }
        try {
            if (pieces.pieces().isEmpty()) return;
            BoundingBox c = pieces.pieces().get(0).getBoundingBox();
            int x = (c.minX() + c.maxX()) / 2, z = c.maxZ() + 2;
            if (x < chunkBox.minX() || x > chunkBox.maxX() || z < chunkBox.minZ() || z > chunkBox.maxZ()) return;
            int y = level.getHeight(Heightmap.Types.WORLD_SURFACE_WG, x, z);
            BlockPos pos = new BlockPos(x, y, z);
            if (!level.getBlockState(pos).canBeReplaced() || !level.getBlockState(pos.below()).isSolid()) return;
            level.setBlock(pos, net.minecraft.world.level.block.Blocks.DARK_OAK_SIGN.defaultBlockState()
                .setValue(net.minecraft.world.level.block.StandingSignBlock.ROTATION, 0), 2);
            if (level.getBlockEntity(pos) instanceof net.minecraft.world.level.block.entity.SignBlockEntity sign) {
                String[] nm = cityName(((long) c.minX() << 32) ^ (c.minZ() & 0xffffffffL)).split("\\|");
                net.minecraft.world.level.block.entity.SignText t = new net.minecraft.world.level.block.entity.SignText()
                    .setMessage(0, net.minecraft.network.chat.Component.literal("[Area] 90"))
                    .setMessage(1, net.minecraft.network.chat.Component.literal(nm[0]))
                    .setMessage(2, net.minecraft.network.chat.Component.literal(nm[1]));
                sign.setText(t, true);
                sign.setWaxed(true);
            }
        } catch (Throwable t) { }
    }

    /** every 4-block grid point (plus the corners) of this rectangle is dry land within LEVEL_TOL of base */
    private static boolean levelGround(GenerationContext ctx, int minX, int minZ, int sx, int sz, int base) {
        int maxX = minX + sx - 1, maxZ = minZ + sz - 1;
        for (int x = minX; ; x = Math.min(x + 4, maxX)) {
            for (int z = minZ; ; z = Math.min(z + 4, maxZ)) {
                int gx = x == minX || x == maxX ? x : (x & ~3), gz = z == minZ || z == maxZ ? z : (z & ~3);
                if (wet(ctx, gx, gz) || Math.abs(surface(ctx, gx, gz) - base) > LEVEL_TOL) return false;
                if (z == maxZ) break;
            }
            if (x == maxX) break;
        }
        return true;
    }

    /** places one random element of the pool centred on x,z on the surface; false if it doesn't fit */
    private boolean place(StructurePiecesBuilder out, GenerationContext ctx, StructureTemplateManager mgr, RandomSource rand,
                          String poolName, int x, int z, int base, int margin, List<BoundingBox> footprints, List<BoundingBox> solids) {
        Optional<Holder.Reference<StructureTemplatePool>> p = pool(ctx, "wf_core:ruined_city/" + poolName);
        if (p.isEmpty() || p.get().value().size() == 0) return false;
        StructurePoolElement el = p.get().value().getRandomTemplate(rand);
        if (el == null || el == net.minecraft.world.level.levelgen.structure.pools.EmptyPoolElement.INSTANCE) return false;
        Rotation rot = Rotation.getRandom(rand);
        BoundingBox b0;
        try { b0 = el.getBoundingBox(mgr, BlockPos.ZERO, rot); } catch (Throwable t) { return false; }
        int sx = b0.getXSpan(), sz = b0.getZSpan();
        int minX = x - sx / 2, minZ = z - sz / 2;
        BoundingBox plot = new BoundingBox(minX - margin, -10000, minZ - margin, minX + sx - 1 + margin, 10000, minZ + sz - 1 + margin);
        if (overlaps(footprints, plot)) return false;
        // ground under the plot: dry and close to the city's base level
        if (!levelGround(ctx, minX - 1, minZ - 1, sx + 2, sz + 2, base)) return false;
        int y = base;
        BlockPos pos = new BlockPos(minX - b0.minX(), y, minZ - b0.minZ());
        BoundingBox box = el.getBoundingBox(mgr, pos, rot);
        if (overlaps(solids, box.inflatedBy(1))) return false;
        out.addPiece(new PoolElementStructurePiece(mgr, el, pos, el.getGroundLevelDelta(), rot, box, LiquidSettings.APPLY_WATERLOGGING));
        footprints.add(plot);
        solids.add(box);
        return true;
    }
}

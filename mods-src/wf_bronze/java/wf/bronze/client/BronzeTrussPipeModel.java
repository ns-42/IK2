package wf.bronze.client;

import com.kipti.bnb.content.decoration.truss.TrussBlock;
import com.kipti.bnb.content.decoration.truss.TrussBlockModel;
import com.kipti.bnb.content.decoration.truss.TrussPipeBlockModel;
import com.tterrag.registrate.util.nullness.NonNullFunction;
import dev.engine_room.flywheel.lib.model.baked.PartialModel;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.block.model.BakedQuad;
import net.minecraft.client.resources.model.BakedModel;
import net.minecraft.core.Direction;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.client.model.data.ModelData;

/** The parent adds the iron truss to the pipe: those quads are taken out and the bronze truss put in, turned the same way. */
public class BronzeTrussPipeModel extends TrussPipeBlockModel {
    private final PartialModel truss;

    public BronzeTrussPipeModel(BakedModel template, PartialModel truss) { super(template, true); this.truss = truss; }

    /** kept in this client class, so that a server never has to look at a model class */
    public static NonNullFunction<BakedModel, ? extends BakedModel> around(PartialModel truss) { return m -> new BronzeTrussPipeModel(m, truss); }

    @Override
    public List<BakedQuad> getQuads(BlockState state, Direction side, RandomSource rand, ModelData data, RenderType type) {
        List<BakedQuad> quads = new ArrayList<>(super.getQuads(state, side, rand, data, type));
        quads.removeIf(q -> q.getSprite().contents().name().getPath().equals("block/industrial_truss"));
        quads.addAll(TrussBlockModel.alternateQuads(data, truss.get().getQuads(state, side, rand, data, type), state.getValue(TrussBlock.AXIS)));
        return quads;
    }
}

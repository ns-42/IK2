package wf.steelstorage;

import com.simibubi.create.api.contraption.transformable.MovedBlockTransformerRegistries;
import net.p3pp3rf1y.sophisticatedstorage.init.ModBlocks;

/** A steel double chest turns with its contraption as the other tiers do. */
final class CreateLink {
    private CreateLink() {}

    static void chest() {
        var turn = MovedBlockTransformerRegistries.BLOCK_TRANSFORMERS.get(ModBlocks.GOLD_CHEST.get());
        if (turn != null && MovedBlockTransformerRegistries.BLOCK_TRANSFORMERS.get(WfSteelStorage.CHEST.get()) == null)
            MovedBlockTransformerRegistries.BLOCK_TRANSFORMERS.register(WfSteelStorage.CHEST.get(), turn);
    }
}

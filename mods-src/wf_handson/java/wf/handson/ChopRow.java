package wf.handson;

import com.pockyl.diegesis.api.scene.InventoryDrawer;
import com.pockyl.diegesis.api.scene.SceneDefinition;
import java.util.Map;
import java.util.Optional;
import net.minecraft.resources.ResourceLocation;

/** The chopping block's scene names no item row: its mod counts on its food bag, and with the bag off nothing can be put on the block. */
public final class ChopRow {
    private static final ResourceLocation CHOP = ResourceLocation.fromNamespaceAndPath("handsonextras", "chopping_block");
    private static final ResourceLocation BOARD = ResourceLocation.fromNamespaceAndPath("handson_delight", "cutting_board");

    private ChopRow() {
    }

    public static void add(Map<ResourceLocation, SceneDefinition> scenes) {
        try {
            SceneDefinition chop = scenes.get(CHOP), board = scenes.get(BOARD);
            // The board's row is taken away when the bag is on, so the bag never gets a row beside it.
            if (chop == null || board == null || chop.inventoryDrawer().isPresent() || board.inventoryDrawer().isEmpty()) return;
            Optional<InventoryDrawer> row = board.inventoryDrawer();
            scenes.put(CHOP, new SceneDefinition(chop.camera(), chop.workPlane(), chop.idleVisible(), chop.nodes(), chop.inventory(), chop.ui(),
                chop.carryPlanes(), row, chop.pouring(), chop.captions(), chop.placing(), chop.clearView(), chop.gains(), chop.putAway(),
                chop.hud(), chop.feedback(), chop.player(), chop.entity(), chop.onHand()));
            WfHandson.LOG.info("[wf_handson] {}", "the chopping block shows the item row");
        } catch (Throwable error) {
            WfHandson.LOG.warn("[wf_handson] no item row at the chopping block", error);
        }
    }
}

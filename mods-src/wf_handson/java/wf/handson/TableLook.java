package wf.handson;

import com.pockyl.diegesis.api.client.DiegesisClient;
import com.pockyl.diegesis.api.client.StationBehavior;
import com.pockyl.diegesis.api.client.StationView;
import com.pockyl.diegesis.api.scene.Visual;
import java.util.Optional;
import net.minecraft.client.Minecraft;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.block.state.BlockState;

/**
 * While a table is worked at, Hands-On draws its body itself, as the plain table: Apothic Enchanting's two keep their own look.
 * And Eterna, Quanta and Arcana stand on a panel beside the book.
 */
public final class TableLook implements StationBehavior {
    public static void add() {
        DiegesisClient.addBehavior(ResourceLocation.fromNamespaceAndPath("handson_vanilla", "enchanting_table"), view -> new TableLook());
    }

    private final StatPanel panel = new StatPanel();
    private int age;

    @Override
    public void onOpen(StationView view) {
        ApothView.forget();
        age = 0;
    }

    @Override
    public void tick(StationView view) {
        Minecraft minecraft = Minecraft.getInstance();
        if (!view.isFocused() || minecraft.screen == null || minecraft.player == null || !ApothView.is(minecraft.player.containerMenu)) return;
        if (age++ % 5 == 0) panel.read(view.level(), view.pos(), minecraft.player);
        view.showOverlay(panel);
    }

    @Override
    public void onSceneReady(StationView view) {
        BlockState state = view.level().getBlockState(view.pos());
        if (!WfHandson.apothTable(state)) return;
        view.node("body").ifPresent(node -> node.setVisual(new Visual(Optional.empty(), Optional.empty(), Optional.empty(), Optional.empty(),
                Optional.of(state), Visual.DEFAULT_ANCHOR, Visual.WHITE, false, false, false, 0.0F, true)));
    }
}

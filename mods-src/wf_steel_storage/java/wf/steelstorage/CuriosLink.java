package wf.steelstorage;

import net.p3pp3rf1y.sophisticatedbackpacks.compat.curios.BackpackCurioRenderer;
import top.theillusivec4.curios.api.client.CuriosRendererRegistry;

/** A worn steel backpack is drawn like the other backpacks. */
final class CuriosLink {
    private CuriosLink() {}

    static void renderer() {
        CuriosRendererRegistry.register(WfSteelStorage.BACKPACK.get(), BackpackCurioRenderer::new);
    }
}

package wf.handson;

import java.lang.reflect.Method;
import net.minecraft.client.resources.model.BakedModel;

/** The model under Continuity's wrappers. */
public final class PlainModel {
    private static boolean said;

    private PlainModel() {}

    public static BakedModel under(BakedModel model) {
        BakedModel at = model;
        try {
            for (int i = 0; i < 8 && at != null && at.getClass().getName().startsWith("me.pepperbell.continuity."); i++) {
                Method wrapped = at.getClass().getMethod("getWrappedModel");
                Object next = wrapped.invoke(at);
                if (!(next instanceof BakedModel under)) break;
                at = under;
            }
        } catch (ReflectiveOperationException | RuntimeException e) {
            if (!said) WfHandson.LOG.warn("[wf_handson] could not look under Continuity's block models", e);
            said = true;
            return model;
        }
        if (at != null && at != model && !said) {
            said = true;
            WfHandson.LOG.info("[wf_handson] other mods' furnaces read under Continuity's models ({})", at.getClass().getSimpleName());
        }
        return at == null ? model : at;
    }
}

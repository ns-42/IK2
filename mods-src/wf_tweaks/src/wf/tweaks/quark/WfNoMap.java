package wf.tweaks.quark;

import java.util.HashMap;
import java.util.Map;
import java.util.function.BiFunction;
import java.util.function.Function;

/** One shared, always-empty map. Anything put into it is dropped, so it can stand in for a map nobody has filled yet. */
public final class WfNoMap extends HashMap<Object, Object> {
    public static final WfNoMap INSTANCE = new WfNoMap();

    private WfNoMap() {
        super(1);
    }

    @Override
    public Object put(Object k, Object v) {
        return null;
    }

    @Override
    public void putAll(Map<?, ?> m) {
    }

    @Override
    public Object putIfAbsent(Object k, Object v) {
        return null;
    }

    @Override
    public Object computeIfAbsent(Object k, Function<? super Object, ?> f) {
        return null;
    }

    @Override
    public Object compute(Object k, BiFunction<? super Object, ? super Object, ?> f) {
        return null;
    }

    @Override
    public Object merge(Object k, Object v, BiFunction<? super Object, ? super Object, ?> f) {
        return null;
    }
}

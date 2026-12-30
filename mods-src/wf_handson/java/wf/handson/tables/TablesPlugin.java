package wf.handson.tables;

import java.util.List;
import java.util.Set;
import net.neoforged.fml.loading.LoadingModList;
import org.objectweb.asm.tree.ClassNode;
import org.spongepowered.asm.mixin.extensibility.IMixinConfigPlugin;
import org.spongepowered.asm.mixin.extensibility.IMixinInfo;

/** The tabs only with both mods there, Sophisticated Storage's part only with that one too. */
public final class TablesPlugin implements IMixinConfigPlugin {
    private boolean both;
    private boolean sophisticated;

    @Override public void onLoad(String mixinPackage) {
        LoadingModList mods = LoadingModList.get();
        both = mods != null && mods.getModFileById("tconstruct") != null && mods.getModFileById("craftingstation") != null;
        sophisticated = both && mods.getModFileById("sophisticatedstorage") != null;
    }

    @Override public String getRefMapperConfig() { return null; }
    @Override public boolean shouldApplyMixin(String target, String mixin) { return mixin.contains("Sophisticated") ? sophisticated : both; }
    @Override public void acceptTargets(Set<String> mine, Set<String> others) { }
    @Override public List<String> getMixins() { return null; }
    @Override public void preApply(String target, ClassNode node, String mixin, IMixinInfo info) { }
    @Override public void postApply(String target, ClassNode node, String mixin, IMixinInfo info) { }
}

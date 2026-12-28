package wf.tweaks.mixin.start;

import java.util.Map;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

/**
 * Now and then (2 of about 30 starts) the game died while starting with "Duplicate client extensions registration for
 * Block{create_connected:brass_chute}": Registrate's one-time listeners are set up while mods load side by side, and
 * in an unlucky order the same listener is added twice. NeoForge treats any second registration as fatal. When the
 * second one is of exactly the same kind as the first, nothing is lost by keeping the first, so that case is let
 * through with a log line; a real conflict (two different kinds for one block) still stops the game as before.
 */
@Pseudo
@Mixin(targets = "net.neoforged.neoforge.client.extensions.common.ClientExtensionsManager", remap = false)
public abstract class ClientExtensionsTwiceMixin {
    @Redirect(method = "register", at = @At(value = "INVOKE", target = "Ljava/util/Map;put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;"),
        remap = false, require = 0)
    private static Object wf$sameKindTwice(Map<Object, Object> map, Object key, Object value) {
        Object old = map.get(key);
        if (old != null && value != null && old != value && old.getClass() == value.getClass()) {
            org.slf4j.LoggerFactory.getLogger("wf_tweaks").warn(
                "[wf_tweaks] client extensions for {} were registered twice with the same kind ({}); kept the first instead of stopping the game",
                key, value.getClass().getName());
            return null;
        }
        return map.put(key, value);
    }
}

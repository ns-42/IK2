package wf.handson.mixin;

import com.pockyl.diegesis.api.scene.SceneDefinition;
import java.util.Map;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.packs.resources.ResourceManager;
import net.minecraft.util.profiling.ProfilerFiller;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.ChopRow;

@Mixin(targets = "com.pockyl.diegesis.impl.client.scene.SceneLibrary", remap = false)
abstract class ChopRowMixin {
    @Inject(method = "prepare(Lnet/minecraft/server/packs/resources/ResourceManager;Lnet/minecraft/util/profiling/ProfilerFiller;)Ljava/util/Map;", at = @At("RETURN"), require = 0)
    private void wf_handson$row(ResourceManager manager, ProfilerFiller profiler, CallbackInfoReturnable<Map<ResourceLocation, SceneDefinition>> cir) {
        ChopRow.add(cir.getReturnValue());
    }
}

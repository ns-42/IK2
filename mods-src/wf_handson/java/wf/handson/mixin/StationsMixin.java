package wf.handson.mixin;

import com.pockyl.diegesis.api.station.StationType;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.ModifyArg;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.WfHandson;

@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.HandsOnVanillaClient", remap = false)
abstract class StationsMixin {
    @ModifyArg(method = "init", remap = false, at = @At(value = "INVOKE", remap = false,
            target = "Lcom/pockyl/diegesis/api/station/MenuBinding$Builder;alsoAccepts([Lnet/minecraft/resources/ResourceLocation;)Lcom/pockyl/diegesis/api/station/MenuBinding$Builder;"))
    private static ResourceLocation[] wfhandson$menus(ResourceLocation[] names) {
        return WfHandson.menus(names);
    }

    @Inject(method = "init", at = @At("TAIL"), remap = false)
    private static void wfhandson$looks(CallbackInfo ci) {
        if (WfHandson.apoth()) wf.handson.TableLook.add();
        if (net.neoforged.fml.ModList.get().isLoaded("irons_spellbooks")) wf.handson.ArcaneAnvil.add();
    }

    @ModifyArg(method = "init", remap = false, at = @At(value = "INVOKE", remap = false,
            target = "Lcom/pockyl/diegesis/api/station/StationType$Builder;openWhen(Lcom/pockyl/diegesis/api/station/StationType$OpenCondition;)Lcom/pockyl/diegesis/api/station/StationType$Builder;"))
    private static StationType.OpenCondition wfhandson$opens(StationType.OpenCondition theirs) {
        return new wf.handson.Opens(theirs);
    }
}

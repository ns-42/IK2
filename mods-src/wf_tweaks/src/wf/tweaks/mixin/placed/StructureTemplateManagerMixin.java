package wf.tweaks.mixin.placed;

import java.util.Optional;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplate;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplateManager;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.placed.PlacedLoot;

/** Each structure file is read once; what its author put on pedestals, shelves, statues and into safes is looked over then. */
@Mixin(StructureTemplateManager.class)
public class StructureTemplateManagerMixin {
    @Inject(method = "tryLoad", at = @At("RETURN"))
    private void wf$placedLoot(ResourceLocation id, CallbackInfoReturnable<Optional<StructureTemplate>> cir) {
        Optional<StructureTemplate> t = cir.getReturnValue();
        if (t != null && t.isPresent()) PlacedLoot.clean(id, t.get());
    }
}

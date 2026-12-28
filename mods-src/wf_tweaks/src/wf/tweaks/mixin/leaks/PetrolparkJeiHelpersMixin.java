package wf.tweaks.mixin.leaks;

import mezz.jei.api.registration.IRecipeCategoryRegistration;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import petrolpark.mc.library.compat.jei.category.builder.PetrolparkCategoryBuilder;

/**
 * Petrolpark's JEI plugin builds its recipe categories first and only then notes down JEI's helpers for this
 * session. So each new category was built with the helpers of the session before, which point at that session's
 * whole JEI data, which holds the category before it, and so on: every world join kept all earlier JEI data alive
 * (about 0.4 GB a time here). The helpers are noted down before the categories are built.
 */
@Pseudo
@Mixin(targets = "petrolpark.mc.library.compat.jei.PetrolparkCreateJEI", remap = false)
public abstract class PetrolparkJeiHelpersMixin {
    @Inject(method = "registerCategories", at = @At("HEAD"), remap = false, require = 0)
    private void wf$helpersOfThisSession(IRecipeCategoryRegistration registration, CallbackInfo ci) {
        PetrolparkCategoryBuilder.helpers = registration.getJeiHelpers();
    }
}

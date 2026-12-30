package wf.tweaks.mixin.jeilook;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/**
 * JEI asks its category order "is this one shown?" many times per lookup. The order keeps its last answer and knows it
 * again only by the very same name objects, but the names were made anew for every question, so it checked and sorted
 * all categories each time (some ms). One name object per category.
 */
@Pseudo
@Mixin(targets = "mezz.jei.library.config.RecipeCategorySortingConfig", remap = false)
public abstract class JeiCategoryNameMixin {
    @Inject(method = "getRecipeCategoryString", at = @At("RETURN"), cancellable = true, require = 0, remap = false)
    private static void wf$sameName(CallbackInfoReturnable<String> cir) {
        cir.setReturnValue(cir.getReturnValue().intern());
    }
}

package wf.tweaks.mixin.jeilook;

import com.lingmu0.JeiPlusPlusMod.client.RecipeTreeData;
import java.util.List;
import java.util.Map;
import java.util.Set;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

/**
 * 12-30 (user: the Part Builder's recipe "just lagged out"; "it's able to be made with like 8 million different types of
 * wood and it has to look them all up"): JEI++'s "default recipe" button on every recipe page wants to know whether this
 * recipe is the chosen one for each of its results, and looked up all recipes for every result to find out: 1,480 woods,
 * 18 to 40 s for the Part Builder. A recipe can only be the chosen one where the player chose it (its own list says so)
 * or where it is on the list that comes with JEI++; only in the second case do the others need to be looked at.
 */
@Pseudo
@Mixin(targets = "com.lingmu0.JeiPlusPlusMod.client.RecipeTreeDefaults", remap = false)
public abstract class JeiDefaultStatusMixin {
    @Shadow(remap = false) @Final private static Map<String, String> RESOLUTIONS;
    @Shadow(remap = false) @Final private static Set<String> BUILTIN_RECIPE_IDS;

    @Redirect(method = "calculateStatus", require = 0, remap = false, at = @At(value = "INVOKE", remap = false,
        target = "Lcom/lingmu0/JeiPlusPlusMod/client/RecipeTreeData;candidates(Lnet/minecraft/world/item/ItemStack;)Ljava/util/List;"))
    private static List<RecipeTreeData.RecipeRef> wf$onlyWhereItCanBe(ItemStack output, RecipeTreeData.RecipeSnapshot recipe) {
        RecipeTreeData.RecipeRef own = recipe.ref();
        if (BUILTIN_RECIPE_IDS.contains(own.registryId())) return RecipeTreeData.candidates(output);
        return own.key().equals(RESOLUTIONS.get(RecipeTreeData.ingredientKey(output))) ? List.of(own) : List.of();
    }
}

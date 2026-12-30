package wf.handson.mixin;

import com.pockyl.diegesis.api.client.MenuAccess;
import com.pockyl.diegesis.api.client.StationView;
import com.pockyl.handson_vanilla.RecipeLaying;
import com.pockyl.handson_vanilla.client.GhostRecipe;
import net.minecraft.client.Minecraft;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.crafting.RecipeHolder;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.StationGrid;
import wf.handson.StationLaying;
import wf.handson.StationSides;
import wf.handson.WfHandson;

/** The server takes the recipe book's packet only for a vanilla kind of menu, so at the crafting station the book lays with clicks. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.CraftingBook", remap = false)
abstract class BookMixin {
    @Inject(method = "lay", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$lay(MenuAccess menu, ResourceLocation id, boolean all, CallbackInfo ci) {
        LocalPlayer player = Minecraft.getInstance().player;
        if (player == null || !WfHandson.stationMenu(menu.handle())) return;
        ci.cancel();
        RecipeHolder<?> recipe = player.level().getRecipeManager().byKey(id).orElse(null);
        if (recipe == null) return;
        StationGrid grid = new StationGrid(menu.handle(), player);
        if (StationLaying.lay(grid, player.getInventory(), recipe, all, menu::click) == RecipeLaying.Outcome.MISSING) {
            GhostRecipe.arrived(grid.containerId, id);
        }
    }

    /** What lies in the chests beside a crafting station counts as at hand, so the book marks and lays it. */
    @Inject(method = "inStation", at = @At("RETURN"), cancellable = true, remap = false)
    private void wfhandson$chests(StationView view, CallbackInfoReturnable<java.util.List<net.minecraft.world.item.ItemStack>> cir) {
        MenuAccess menu = view.menu();
        if (menu == null || !WfHandson.stationMenu(menu.handle())) return;
        java.util.List<net.minecraft.world.item.ItemStack> beside = StationSides.items(menu.handle());
        if (beside.isEmpty()) return;
        java.util.List<net.minecraft.world.item.ItemStack> all = new java.util.ArrayList<>(cir.getReturnValue());
        all.addAll(beside);
        cir.setReturnValue(all);
    }
}

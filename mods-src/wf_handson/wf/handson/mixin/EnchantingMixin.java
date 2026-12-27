package wf.handson.mixin;

import com.pockyl.diegesis.api.client.StationView;
import com.pockyl.handson_vanilla.client.OpenBook;
import java.util.List;
import net.minecraft.client.Minecraft;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.world.inventory.EnchantmentMenu;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.ModifyArg;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.ApothView;
import wf.handson.WfHandson;

/** Apothic Enchanting's table on Hands-On's book: every clue of an offer, the infusions, and Eterna, Quanta and Arcana at the foot. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.EnchantingTableBehavior", remap = false)
abstract class EnchantingMixin {
    private static final String WFHANDSON$FIT = "Lcom/pockyl/handson_vanilla/client/EnchantingTableBehavior;fit(Ljava/util/List;Lnet/minecraft/network/chat/Component;IZFFI)V";
    @Unique private EnchantmentMenu wfhandson$menu;
    @Unique private int wfhandson$row;

    @Inject(method = "tooltip", at = @At("HEAD"), remap = false)
    private void wfhandson$offer(EnchantmentMenu menu, LocalPlayer player, int n, boolean creative, int clueLines,
            CallbackInfoReturnable<List<?>> cir) {
        wfhandson$menu = menu;
        wfhandson$row = n;
    }

    @Unique private boolean wfhandson$small() {
        return WfHandson.apoth() && ApothView.many(wfhandson$menu, wfhandson$row);
    }

    @ModifyArg(method = "tooltip", index = 1, remap = false, at = @At(value = "INVOKE", ordinal = 0, remap = false, target = WFHANDSON$FIT))
    private Component wfhandson$words(Component written) {
        return WfHandson.apoth() ? ApothView.words(wfhandson$menu, wfhandson$row, written) : written;
    }

    /** Several names are written in the size of the costs, so they fit an offer's row. */
    @ModifyArg(method = "tooltip", index = 4, remap = false, at = @At(value = "INVOKE", ordinal = 0, remap = false, target = WFHANDSON$FIT))
    private float wfhandson$size(float size) {
        return wfhandson$small() ? 0.67F : size;
    }

    @ModifyArg(method = "tooltip", index = 5, remap = false, at = @At(value = "INVOKE", ordinal = 0, remap = false, target = WFHANDSON$FIT))
    private float wfhandson$height(float height) {
        return wfhandson$small() ? 7.0F : height;
    }

    @ModifyArg(method = "tooltip", index = 6, remap = false, at = @At(value = "INVOKE", ordinal = 0, remap = false, target = WFHANDSON$FIT))
    private int wfhandson$lines(int most) {
        return wfhandson$small() ? most + 1 : most;
    }

    /** What an infusion takes may lie on the table though it takes no enchantment. */
    @Inject(method = "usable", at = @At("RETURN"), cancellable = true, remap = false)
    private static void wfhandson$usable(StationView view, ItemStack stack, CallbackInfoReturnable<Boolean> cir) {
        if (!cir.getReturnValue() && WfHandson.apoth() && ApothView.open() && ApothView.infusable(stack)) cir.setReturnValue(true);
    }

    @Inject(method = "paintFoot", at = @At("HEAD"), remap = false)
    private void wfhandson$foot(OpenBook.Canvas canvas, CallbackInfo ci) {
        MutableComponent[] foot = WfHandson.apoth() ? ApothView.foot() : null;
        if (foot == null) return;
        // Eterna and Quanta on the left page's foot, Arcana on the right one's; the player's level stands between them.
        float[] middle = {-74.0F, -36.0F, 50.0F};
        int[] ink = {0x2E7D32, 0xB3262B, 0x7A1FA2};
        for (int i = 0; i < 3; i++) {
            float wide = Minecraft.getInstance().font.width(foot[i]) * 0.67F;
            canvas.text(foot[i].getVisualOrderText(), middle[i] - wide / 2.0F, 143.0F, 0.67F, ink[i], 1.0F);
        }
    }
}

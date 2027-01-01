package wf.tweaks.mixin.fishlook;

import java.util.Map;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.fishlook.FishLooks;

/** Hands-On Fishing's catch on the line: the species that took the hook, or the one the item shows. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_fishing.client.rod.HungFish", remap = false)
public abstract class HungFishMixin {
    @Shadow(remap = false) @Final private static Map<Integer, Entity> FISH;

    @Inject(method = "standIn", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$named(Item item, Level level, CallbackInfoReturnable<Entity> cir) {
        Entity made = FishLooks.make(item, level);
        if (made != null) cir.setReturnValue(made);
    }

    @Inject(method = "standIn", at = @At("RETURN"), require = 0, remap = false)
    private static void wf$species(Item item, Level level, CallbackInfoReturnable<Entity> cir) {
        FishLooks.dress(cir.getReturnValue(), item);
    }

    /** One per catch is enough: the wrasse's creature and item have different names, so the mod would make a new one each frame. */
    @Inject(method = "fish", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$keep(int bobber, Item item, Level level, CallbackInfoReturnable<Entity> cir) {
        EntityType<?> type = FishLooks.typeOf(item);
        if (type == null) return;
        Entity fish = FISH.get(bobber);
        if (fish != null && fish.level() == level && fish.getType() == type) cir.setReturnValue(fish);
    }

    @Inject(method = "fish", at = @At(value = "INVOKE", target = "Ljava/util/Map;put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;",
        shift = At.Shift.AFTER, remap = false), require = 0, remap = false)
    private static void wf$hooked(int bobber, Item item, Level level, CallbackInfoReturnable<Entity> cir) {
        FishLooks.like(bobber, FISH.get(bobber));
    }

    @Inject(method = "prune", at = @At("HEAD"), require = 0, remap = false)
    private static void wf$forget(Level level, CallbackInfo ci) {
        FishLooks.forget(level);
    }
}

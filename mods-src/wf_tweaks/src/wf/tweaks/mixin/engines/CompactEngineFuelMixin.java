package wf.tweaks.mixin.engines;

import com.jesz.createdieselgenerators.CDGRegistries;
import com.jesz.createdieselgenerators.fuel_type.FuelType;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.material.Fluid;
import net.neoforged.neoforge.fluids.FluidStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/**
 * Create Compact Engines decides what is fuel from the fluid's name: every fluid whose id starts with
 * "createdieselgenerators:" or contains "diesel", "fuel", "ethanol" ... counts. All sixteen colours of Diesel
 * Generators' cement match that (the mod's own name contains "diesel") and ran the engine at full diesel power, and so
 * did crude oil straight from the pumpjack. Here Diesel Generators' own fuel list decides instead (its fuel_type data:
 * the fluid tags c:diesel, c:gasoline, c:biodiesel, c:ethanol, c:plantoil in this pack), so a compact engine burns
 * exactly what the other diesel engines burn. How strong each fuel is stays the mod's own business.
 */
@Pseudo
@Mixin(targets = "com.createcompactengines.block.entity.CompactEngineBlockEntity", remap = false)
public abstract class CompactEngineFuelMixin {
    @Unique
    private Fluid wf$askedFluid;
    @Unique
    private boolean wf$askedAnswer;
    @Unique
    private int wf$askedAgo;

    @Inject(method = "isValidFuel", at = @At("HEAD"), cancellable = true, remap = false, require = 0)
    private void wf$dieselGeneratorsDecides(FluidStack fluid, CallbackInfoReturnable<Boolean> cir) {
        if (fluid == null || fluid.isEmpty()) {
            return;
        }
        try {
            Fluid f = fluid.getFluid();
            // asked several times a tick; the list only changes with a datapack reload, so ask it again now and then
            if (f == this.wf$askedFluid && this.wf$askedAgo++ < 200) {
                cir.setReturnValue(this.wf$askedAnswer);
                return;
            }
            Level level = ((BlockEntity) (Object) this).getLevel();
            if (level == null) {
                return;
            }
            FuelType type = FuelType.getTypeFor(level.registryAccess().lookupOrThrow(CDGRegistries.FUEL_TYPE), f);
            boolean fuel = type != null && type != FuelType.EMPTY && type.isFlammable();
            this.wf$askedFluid = f;
            this.wf$askedAnswer = fuel;
            this.wf$askedAgo = 0;
            cir.setReturnValue(fuel);
        } catch (Throwable t) {
            // Diesel Generators' list is not there (should not happen): the mod's own answer stands
        }
    }
}

package wf.tweaks.city;

import net.minecraft.core.registries.Registries;
import net.minecraft.world.level.levelgen.structure.StructureType;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredRegister;

public final class WfCityRegistry {
    public static final DeferredRegister<StructureType<?>> TYPES = DeferredRegister.create(Registries.STRUCTURE_TYPE, "wf_tweaks");
    public static final DeferredHolder<StructureType<?>, StructureType<WfRuinedCity>> RUINED_CITY =
        TYPES.register("ruined_city", () -> () -> WfRuinedCity.CODEC);
    public static void register(IEventBus bus) { TYPES.register(bus); }
}

# wf_tweaks (partial)

Source of the parts written so far for this repository. The rest of the mod follows.

- `village/WfVillagePlaces` + `mixin/village/McaVillageFoundingMixin`: MCA founds villages by itself only inside the structures of `#wf_tweaks:mca_villages`.
- `bmc/WfOneSwing` + `mixin/bmc/*`: every armed mob with an attack method of its own swings once per attack under Better Mob Combat (it played each blow twice).
- `perf/*` + `mixin/perf`, `mixin/dh`, `mixin/rhino`, `mixin/quark`, `mixin/iaf`, `mixin/kingdoms`: performance work and the measuring tools behind it. The tools are switched from `config/wf_perf.properties` (`histo=`, `jfr=`, `leaks=`, `heapwho=`, `log`, `frames`); they do nothing unless asked.
- `leaks/WfLeaks` + `leaks/WfLeaksClient`: after a world is left, lets go of what other mods (and two of our own) still kept of it, so that joining again does not add another copy of the world to memory. Each entry in the code says which mod kept what.
- `mixin/dh/DhBeaconCacheCloseMixin`: Distant Horizons forgot to close one of its two save caches per level; its once-a-second check of that cache kept every world that was left alive under ZGC. This was the largest part of the "memory grows with every rejoin" problem.
- `mixin/leaks/PetrolparkJeiHelpersMixin`: the Petrolpark library kept the JEI helpers of the first session for ever.
- `mixin/atl/AtlTrackingMixin`: switches off All The Leaks' own list of "should be gone" objects (its fixes stay). That list asks its weak references for their objects, which under ZGC can keep them alive.
- `mixin/start/ClientExtensionsTwiceMixin`: guard against a start-up crash that happens now and then ("Duplicate client extensions registration") when two mod-loading threads run a Registrate callback at the same time.
- `leaks/WfLeakFinder`, `leaks/WfHeapWho`, `leaks/WfHprof`: test tools. The finder walks everything reachable from static fields and threads and reports worlds, servers, entities that are not the current ones. The other two write a heap dump and read it backwards from an old server (or old player) to its holders, and list the weak references that point into the old world and who owns them.

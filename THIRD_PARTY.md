# Third-party work used here

- **Sophisticated Emerald Upgrade** (Reggarf, MIT): `mods-src/wf_steel_storage` follows how it adds a storage tier. Its licence text is in that folder's `resources`.
- **Bits 'n' Bobs** (Cake and contributors, MIT): the truss pipe code in `mods-src/wf_steel` and `mods-src/wf_bronze`.
- **Create: Connected Encased** and **Create Encased** (MIT): the bronze encased models, recipes and textures under `mods-src/wf_bronze/resources/assets/create_connected_encased` and `data/create_connected_encased`.
- **Alloyed** (MIT): the steel and bronze shades. `kubejs/assets/alloyed/textures/block/steel_catwalk_rail.png` is its steel catwalk railing with the wooden handrail redrawn in its own steel.
- **Hands-On Vanilla**, **Diegesis** (Pocky, MIT) and **Hands-On Alchemy** (Vitral, MIT): `mods-src/wf_handson` works with these. Its arcane anvil scene follows Hands-On Vanilla's anvil scene (MIT).
- **Tinkers' Ponder** (Chemiofitor, MIT): `kubejs/client_scripts/wf_tinkers_ponder.js` is a port of its scenes.
- **Tinkers' Platinum & Tungsten** (MIT): `kubejs/data/tconstruct/tinkering/materials/stats/platinum.json` started from its platinum values.
- **Field Guide** (Evan and Kobber, MIT): nothing of it is in this repository. `config/fieldguide-server.json` turns on its book item, the Animals quests use its advancements as tasks, and `mods-src/wf_tweaks` has a test tool (`perf/WfEntities.java`) that lists which creatures it will show.
- **ModernFix** (embeddedt, LGPL-3.0): nothing of it is in this repository. `config/modernfix-mixins.properties` turns its soft structure-template cache off.
- **Wild Threefold Compat** (chauv941, All Rights Reserved): nothing of it is in this repository. `mods-src/wf_tweaks/src/wf/tweaks/animals` gives its megalodon a spawn rule and its health and damage, and `kubejs/data/warfactions/neoforge/biome_modifier/megalodon.json` lets it spawn.
- **Naturalist**, **Quark**, **Critters and Companions**, **Creatures and Beasts**, **Hybrid Aquatic**, **Alex's Mobs**: the files under `kubejs/data/warfactions/loot_modifiers/pair_*`, `kubejs/data/crittersandcompanions`, `kubejs/data/cnb` and `kubejs/assets/naturalist/lang` only point at their loot tables, items and names; none of their own files are copied.

// WarFactions (WF6): loot cleanup, every loot table (chests, mobs, fishing, archaeology, everything).
//  - Items removed from the pack (config/item_obliterator.json5) never roll, so a chest doesn't hand you something that
//    vanishes from your hands. Items that other scripts swap for a kept version (wf_dup_convert, wf_steel_unify,
//    wf_armor_convert, wf_plate_unify) are left off this list so they still get swapped.
//  - Tools and weapons from other mods (tag warfactions:non_tinkers_tools, set by wf_tinkers_only_tools.js) become the
//    Tinkers' Construct tool of the same kind as the loot rolls: sword, hand axe, pickaxe, shovel, hoe, longbow,
//    crossbow, head in the nearest Tinkers material. Only plain stacks (wear, enchantments, repair cost) - affixed,
//    named or quest items are left alone. Spears, maces and other odd shapes stay as they are. Chests that were
//    filled before this script existed are converted when opened.
//  - Emeralds in structure chests are coin now (emeralds stopped being money): 1 emerald -> 1 bevel, an emerald block
//    -> 1 cog, the same rate the villagers use (wf_villager_coins.js). Mined or farmed emeralds stay emeralds.
// Uses wfTcTool() (wf_mob_gear.js) and wftcConvert()/wftcPlain() (wf_tool_convert.js). Rhino: var only.
var WFLC_GONE = [
  'deep_aether:storm_bow', 'deep_aether:blade_of_luck',   // 12-16 (user)
  'lfpirates:hook', 'lfpirates:iron_cutlass', 'lfpirates:bone_cutlass', 'lfpirates:poison_bone_cutlass',
  'goblins_tyranny:bomb', 'goblins_tyranny:fire_bomb', 'goblins_tyranny:gaz_bomb', 'goblins_tyranny:bomb_bag', 'kingsandmonsters:ogre_merchant_backpack', 'goblins_tyranny:goblin_sword',
  'goblins_tyranny:goblin_axe', 'goblins_tyranny:goblin_mace', 'goblins_tyranny:goblin_upgraded_mace', 'goblins_tyranny:goblin_spear', 'goblins_tyranny:goblin_shield', 'goblins_tyranny:blue_loincloth_chestplate',
  'goblins_tyranny:purple_loincloth_chestplate', 'goblins_tyranny:red_loincloth_chestplate', 'goblins_tyranny:mushroom_hat_helmet', 'goblins_tyranny:goblins_prototype_chestplate', 'goblins_tyranny:upgraded_prototype_chestplate', 'goblins_tyranny:reinforced_prototype_helmet',
  'goblins_tyranny:reinforced_prototype_chestplate', 'goblins_tyranny:reinforced_prototype_leggings', 'goblins_tyranny:reinforced_prototype_boots', 'kingsandmonsters:bog_iron_sword', 'kingsandmonsters:bog_iron_axe', 'kingsandmonsters:bog_iron_pickaxe',
  'kingsandmonsters:bog_iron_shovel', 'kingsandmonsters:bog_iron_hoe', 'kingsandmonsters:bogfang_blade', 'kingsandmonsters:bone_club', 'kingsandmonsters:hunters_spear', 'kingsandmonsters:kings_cleaver',
  'kingsandmonsters:ogre_hookblade', 'kingsandmonsters:ogre_kings_club', 'kingsandmonsters:brute_gauntlets', 'kingsandmonsters:buckler', 'kingsandmonsters:creative_destroyer', 'kingsandmonsters:bog_iron_helmet',
  'kingsandmonsters:bog_iron_chestplate', 'kingsandmonsters:bog_iron_leggings', 'kingsandmonsters:bog_iron_boots', 'kingsandmonsters:blackhide_helmet', 'kingsandmonsters:blackhide_chestplate', 'kingsandmonsters:blackhide_leggings',
  'kingsandmonsters:blackhide_boots', 'kingsandmonsters:boghide_helmet', 'kingsandmonsters:boghide_chestplate', 'kingsandmonsters:boghide_leggings', 'kingsandmonsters:boghide_boots', 'kingsandmonsters:bogsteel_chestplate',
  'kingsandmonsters:brutes_helm', 'kingsandmonsters:candle_helmet', 'kingsandmonsters:ogre_kings_crown', 'kingsandmonsters:ogre_loincloth', 'kingsandmonsters:padded_earmuffs', 'tconstruct:war_pick',
  'tconstruct:helmet_plating_cast', 'tconstruct:chestplate_plating_cast', 'tconstruct:leggings_plating_cast', 'tconstruct:boots_plating_cast', 'tconstruct:maille_cast', 'tconstruct:helmet_plating_sand_cast',
  'tconstruct:chestplate_plating_sand_cast', 'tconstruct:leggings_plating_sand_cast', 'tconstruct:boots_plating_sand_cast', 'tconstruct:maille_sand_cast', 'tconstruct:helmet_plating_red_sand_cast', 'tconstruct:chestplate_plating_red_sand_cast',
  'tconstruct:leggings_plating_red_sand_cast', 'tconstruct:boots_plating_red_sand_cast', 'tconstruct:maille_red_sand_cast', 'tconstruct:travelers_helmet', 'tconstruct:travelers_chestplate', 'tconstruct:travelers_leggings',
  'tconstruct:travelers_boots', 'tconstruct:plate_helmet', 'tconstruct:plate_chestplate', 'tconstruct:plate_leggings', 'tconstruct:plate_boots',
  'tconstruct:slime_helmet', 'tconstruct:slimy_chestplate', 'tconstruct:slime_leggings', 'tconstruct:slime_boots', 'tconstruct:helmet_plating',
  'tconstruct:chestplate_plating', 'tconstruct:leggings_plating', 'tconstruct:boots_plating', 'tconstruct:helmet_plating_dummy', 'tconstruct:chestplate_plating_dummy', 'tconstruct:leggings_plating_dummy',
  'tconstruct:boots_plating_dummy', 'tconstruct:maille', 'vectorbots:armor_plate_1', 'vectorbots:armor_plate_2', 'vectorbots:armor_plate_3',
  'vectorbots:autocannon_kit', 'vectorbots:cargo_car', 'vectorbots:combat_jacket', 'vectorbots:control_pod', 'vectorbots:cradle', 'vectorbots:cradle_fa',
  'vectorbots:cradle_h', 'vectorbots:cradle_vanguard', 'vectorbots:exo_clip', 'vectorbots:exo_frame', 'vectorbots:exo_grenade', 'vectorbots:exo_rounds',
  'vectorbots:field_hand', 'vectorbots:field_hand_dock', 'vectorbots:forester_kit', 'vectorbots:gun_car', 'vectorbots:heavy_cannon_kit', 'vectorbots:heavy_cannon_kit_3',
  'vectorbots:jacket_cell', 'vectorbots:jump_jet_1', 'vectorbots:jump_jet_2', 'vectorbots:jump_jet_3', 'vectorbots:locomotive', 'vectorbots:longhammer',
  'vectorbots:longhammer_drum', 'vectorbots:longknife', 'vectorbots:marksman_rifle_kit', 'vectorbots:mine_layer_kit', 'vectorbots:missile_battery', 'vectorbots:monorail',
  'vectorbots:mortar_kit', 'vectorbots:nightjar', 'vectorbots:nightjar_mk2', 'vectorbots:orbiting_dish', 'vectorbots:proximity_mine', 'vectorbots:relay_tower',
  'vectorbots:scatter_rifle_kit', 'vectorbots:security_camera', 'vectorbots:sentry_turret', 'vectorbots:servo_arm', 'vectorbots:shoulder_rig', 'vectorbots:spider_quad',
  'vectorbots:spider_quad_mortar', 'vectorbots:station', 'vectorbots:surveillance_monitor', 'vectorbots:tail_car', 'vectorbots:targeting_core_1', 'vectorbots:targeting_core_2',
  'vectorbots:terminal', 'vectorbots:u', 'vectorbots:udf_helmet', 'vectorbots:udf_visor_helmet', 'vectorbots:vanguard_kit', 'fracturepoint:cure',
  'fracturepoint:propital', 'createbigcannons:autocannon_barrel_cast_mould', 'createbigcannons:autocannon_breech_cast_mould', 'createbigcannons:autocannon_recoil_spring_cast_mould', 'createbigcannons:basin_foundry_lid', 'createbigcannons:bronze_autocannon_breech_extractor',
  'createbigcannons:bronze_scrap', 'createbigcannons:bronze_sliding_breechblock', 'createbigcannons:built_up_nethersteel_cannon_barrel', 'createbigcannons:built_up_nethersteel_cannon_chamber', 'createbigcannons:built_up_steel_cannon_barrel', 'createbigcannons:built_up_steel_cannon_chamber',
  'createbigcannons:cannon_builder', 'createbigcannons:cannon_drill', 'createbigcannons:cannon_end_cast_mould', 'createbigcannons:cast_iron_autocannon_breech_extractor', 'createbigcannons:cast_iron_sliding_breechblock', 'createbigcannons:casting_sand',
  'createbigcannons:incomplete_bronze_autocannon_breech', 'createbigcannons:incomplete_bronze_autocannon_recoil_spring', 'createbigcannons:incomplete_bronze_sliding_breech', 'createbigcannons:incomplete_cast_iron_autocannon_breech', 'createbigcannons:incomplete_cast_iron_autocannon_recoil_spring', 'createbigcannons:incomplete_cast_iron_sliding_breech',
  'createbigcannons:incomplete_nethersteel_screw_breech', 'createbigcannons:incomplete_steel_autocannon_breech', 'createbigcannons:incomplete_steel_autocannon_recoil_spring', 'createbigcannons:incomplete_steel_screw_breech', 'createbigcannons:incomplete_steel_sliding_breech', 'createbigcannons:large_cast_mould',
  'createbigcannons:large_nethersteel_cannon_layer', 'createbigcannons:large_steel_cannon_layer', 'createbigcannons:medium_cast_mould', 'createbigcannons:medium_nethersteel_cannon_layer', 'createbigcannons:medium_steel_cannon_layer', 'createbigcannons:molten_bronze_bucket',
  'createbigcannons:molten_cast_iron_bucket', 'createbigcannons:molten_nethersteel_bucket', 'createbigcannons:molten_steel_bucket', 'createbigcannons:nethersteel_screw_lock', 'createbigcannons:partial_bronze_autocannon_breech_extractor', 'createbigcannons:partial_cast_iron_autocannon_breech_extractor',
  'createbigcannons:partial_steel_autocannon_breech_extractor', 'createbigcannons:quickfiring_mechanism', 'createbigcannons:screw_breech_cast_mould', 'createbigcannons:sliding_breech_cast_mould', 'createbigcannons:small_cast_mould', 'createbigcannons:small_nethersteel_cannon_layer',
  'createbigcannons:small_steel_cannon_layer', 'createbigcannons:steel_autocannon_breech_extractor', 'createbigcannons:steel_scrap', 'createbigcannons:steel_screw_lock', 'createbigcannons:steel_sliding_breechblock', 'createbigcannons:unbored_bronze_autocannon_barrel',
  'createbigcannons:unbored_bronze_autocannon_breech', 'createbigcannons:unbored_bronze_autocannon_recoil_spring', 'createbigcannons:unbored_bronze_cannon_barrel', 'createbigcannons:unbored_bronze_cannon_chamber', 'createbigcannons:unbored_bronze_sliding_breech', 'createbigcannons:unbored_cast_iron_autocannon_barrel',
  'createbigcannons:unbored_cast_iron_autocannon_breech', 'createbigcannons:unbored_cast_iron_autocannon_recoil_spring', 'createbigcannons:unbored_cast_iron_cannon_barrel', 'createbigcannons:unbored_cast_iron_cannon_chamber', 'createbigcannons:unbored_cast_iron_sliding_breech', 'createbigcannons:unbored_large_nethersteel_cannon_layer',
  'createbigcannons:unbored_large_steel_cannon_layer', 'createbigcannons:unbored_medium_nethersteel_cannon_layer', 'createbigcannons:unbored_medium_steel_cannon_layer', 'createbigcannons:unbored_nethersteel_screw_breech', 'createbigcannons:unbored_small_nethersteel_cannon_layer', 'createbigcannons:unbored_small_steel_cannon_layer',
  'createbigcannons:unbored_steel_autocannon_barrel', 'createbigcannons:unbored_steel_autocannon_breech', 'createbigcannons:unbored_steel_autocannon_recoil_spring', 'createbigcannons:unbored_steel_screw_breech', 'createbigcannons:unbored_steel_sliding_breech', 'createbigcannons:unbored_very_large_nethersteel_cannon_layer',
  'createbigcannons:unbored_very_large_steel_cannon_layer', 'createbigcannons:unbored_very_small_nethersteel_cannon_layer', 'createbigcannons:unbored_very_small_steel_cannon_layer', 'createbigcannons:very_large_cast_mould', 'createbigcannons:very_large_nethersteel_cannon_layer', 'createbigcannons:very_large_steel_cannon_layer',
  'createbigcannons:very_small_cast_mould', 'createbigcannons:very_small_nethersteel_cannon_layer', 'createbigcannons:very_small_steel_cannon_layer', 'trydeas_meleez:wrench', 'zw_equipment:pipe_wrench', 'supplementaries:wrench',
  'trydeas_meleez:f_type_wrench', 'refurbished_furniture:toast', 'refurbished_furniture:sweet_berry_jam', 'refurbished_furniture:sweet_berry_jam_toast', 'refurbished_furniture:glow_berry_jam', 'refurbished_furniture:glow_berry_jam_toast',
  'refurbished_furniture:sea_salt', 'refurbished_furniture:cheese', 'refurbished_furniture:cheese_sandwich', 'refurbished_furniture:raw_meatlovers_pizza', 'refurbished_furniture:cooked_meatlovers_pizza', 'refurbished_furniture:meatlovers_pizza_slice',
  'refurbished_furniture:spatula', 'refurbished_furniture:knife', 'refurbished_furniture:oak_cutting_board', 'refurbished_furniture:spruce_cutting_board', 'refurbished_furniture:birch_cutting_board', 'refurbished_furniture:jungle_cutting_board',
  'refurbished_furniture:acacia_cutting_board', 'refurbished_furniture:dark_oak_cutting_board', 'refurbished_furniture:mangrove_cutting_board', 'refurbished_furniture:cherry_cutting_board', 'refurbished_furniture:crimson_cutting_board', 'refurbished_furniture:warped_cutting_board',
  'vkbc:apple_juice_bucket', 'fracturepoint:resin', 'fracturepoint:raw_fiber', 'modernapparel:modern_casual_style_schematic', 'lrtactical:detonator', 'lrtactical:flash_shield',
  'lrtactical:consumable', 'lrtactical:melee', 'addictives:velo', 'addictives:cuba', 'addictives:iceberg', 'addictives:killa',
  'addictives:pablo', 'addictives:greatest', 'addictives:winna', 
  
  'butchery:coin', 'butchery:meat_grinder', 'butchery:sausage_attachment', 'butchery:raw_beef_mince', 'butchery:cooked_beef_mince', 'butchery:raw_lamb_mince', 'butchery:cooked_lamb_mince', 
  // 12-25 (user): Butchery costumes, dragon scale set, sulfur
  'butchery:pillager_armor_helmet', 'butchery:pillager_armor_chestplate', 'butchery:pillager_armor_leggings', 'butchery:pillager_armor_boots', 'butchery:vindicatorarmor_helmet', 'butchery:vindicatorarmor_chestplate', 'butchery:vindicatorarmor_leggings', 'butchery:vindicatorarmor_boots', 'butchery:evoker_robes_helmet', 'butchery:evoker_robes_chestplate', 'butchery:evoker_robes_leggings', 'butchery:evoker_robes_boots', 'butchery:witches_clothes_helmet', 'butchery:witches_clothes_chestplate', 'butchery:piglin_brute_armor_chestplate', 'butchery:stray_necklace_chestplate', 'butchery:dragon_scale_armor_helmet', 'butchery:dragon_scale_armor_chestplate', 'butchery:dragon_scale_armor_leggings', 'butchery:dragon_scale_armor_boots', 'butchery:dragon_smithing_template', 'butchery:dragon_scale', 'butchery:sulfur_ore', 'butchery:deepslate_sulfur_ore',
  'zw_equipment:scissors', 'zw_equipment:syringe', 'zw_equipment:welding_torch', 'zw_equipment:microphone',
  'zw_equipment:iron_rod', 'zw_equipment:backpack', 'fracturepoint:backpack_upgrade_tier2', 'fracturepoint:backpack_upgrade_tier3', 'zw_equipment:top_material',
  'zw_equipment:bottoms_material', 'zw_equipment:hat_material', 'zw_equipment:footwear_material', 'villagerpatrols:knight_sword', 'villagerpatrols:knight_short_sword', 'villagerpatrols:knight_leader_sword',
  'villagerpatrols:evil_knight_sword', 'villagerpatrols:evil_knight_short_sword', 'villagerpatrols:evil_knight_leader_sword', 'villagerpatrols:knight_mace', 'villagerpatrols:evil_knight_mace', 'villagerpatrols:knight_lance',
  'villagerpatrols:bandit_dagger', 'villagerpatrols:war_axe', 'villagerpatrols:heavy_war_axe', 'villagerpatrols:elven_sword', 'villagerpatrols:dwarf_axe', 'villagerpatrols:lute',
  'villagerpatrols:wizard_staff', 'villagerpatrols:elf_spawn_egg', 'villagerpatrols:dwarf_spawn_egg', 'villagerpatrols:village_guard_spawn_egg', 'villagerpatrols:village_guard_leader_spawn_egg', 'wf_metalweapons:diamond_plate',
  'wf_metalweapons:incomplete_diamond_plate', 'irons_artifice:clockwork_rifle', 'irons_artifice:cowboy_hat', 'alexsmobs:novelty_hat', 'alloyed:forge',
  'rsgauges:empty_syringe', 'rsgauges:awesome_syringe', 'rsgauges:transport_terminal', 'rsgauges:transport_chip', 'rsgauges:switchlink_pearl', 'rsgauges:industrial_switchlink_receiver',
  'rsgauges:industrial_switchlink_receiver_analog', 'rsgauges:industrial_switchlink_pulse_receiver', 'rsgauges:industrial_switchlink_cased_receiver', 'rsgauges:industrial_switchlink_cased_pulse_receiver', 'rsgauges:industrial_switchlink_relay', 'rsgauges:industrial_switchlink_relay_analog',
  'rsgauges:industrial_switchlink_pulse_relay', 'rsgauges:industrial_block_detector', 'rsgauges:arrow_target', 'kaleidoscope_cookery:tomato_crop', 'farm_and_charm:tomato', 'farm_and_charm:tomato_seeds',
  'farm_and_charm:rotten_tomato', 'farm_and_charm:tomato_bag', 'farm_and_charm:onion', 'farm_and_charm:onion_bag', 'butchery:dragon_scale_ingot',
  'butchery:dragon_scale_block', 'minecraft:smithing_template', 'slotsmachine:copper_coin', 'slotsmachine:iron_coin', 'slotsmachine:gold_coin', 'slotsmachine:netherite_coin',
  'slotsmachine:coin_pouch', 'lightmanscurrency:coin_copper', 'lightmanscurrency:coinpile_copper', 'lightmanscurrency:coinblock_copper', 'lightmanscurrency:coin_chocolate_copper', 'lightmanscurrency:coinpile_chocolate_copper',
  'lightmanscurrency:coinblock_chocolate_copper', 'lightmanscurrency:coin_iron', 'lightmanscurrency:coinpile_iron', 'lightmanscurrency:coinblock_iron', 'lightmanscurrency:coin_chocolate_iron', 'lightmanscurrency:coinpile_chocolate_iron',
  'lightmanscurrency:coinblock_chocolate_iron', 'lightmanscurrency:coin_gold', 'lightmanscurrency:coinpile_gold', 'lightmanscurrency:coinblock_gold', 'lightmanscurrency:coin_chocolate_gold', 'lightmanscurrency:coinpile_chocolate_gold',
  'lightmanscurrency:coinblock_chocolate_gold', 'lightmanscurrency:coin_emerald', 'lightmanscurrency:coinpile_emerald', 'lightmanscurrency:coinblock_emerald', 'lightmanscurrency:coin_chocolate_emerald', 'lightmanscurrency:coinpile_chocolate_emerald',
  'lightmanscurrency:coinblock_chocolate_emerald', 'lightmanscurrency:coin_diamond', 'lightmanscurrency:coinpile_diamond', 'lightmanscurrency:coinblock_diamond', 'lightmanscurrency:coin_chocolate_diamond', 'lightmanscurrency:coinpile_chocolate_diamond',
  'lightmanscurrency:coinblock_chocolate_diamond', 'lightmanscurrency:coin_netherite', 'lightmanscurrency:coinpile_netherite', 'lightmanscurrency:coinblock_netherite', 'lightmanscurrency:coin_chocolate_netherite', 'lightmanscurrency:coinpile_chocolate_netherite',
  'lightmanscurrency:coinblock_chocolate_netherite', 'lightmanscurrency:coin_ancient', 'lightmanscurrency:coinmint', 'create_lnl:thruster', 'chovys_apocalypse_mod:necroshroom', 'chovys_apocalypse_mod:croissan',
  'chovys_apocalypse_mod:lettuce', 'chovys_apocalypse_mod:banana', 'chovys_apocalypse_mod:pepper', 'chovys_apocalypse_mod:corn', 'chovys_apocalypse_mod:onion', 'chovys_apocalypse_mod:tomato',
  'chovys_apocalypse_mod:flour', 'prefab:item_swift_blade_copper', 'prefab:item_swift_blade_gold', 'prefab:item_swift_blade_diamond', 'prefab:item_swift_blade_iron', 'prefab:item_swift_blade_stone',
  'prefab:item_swift_blade_wood', 'prefab:item_swift_blade_osmium', 'prefab:item_swift_blade_bronze', 'prefab:item_swift_blade_netherite', 'prefab:item_swift_blade_steel', 'prefab:item_swift_blade_obsidian',
  'prefab:item_sickle_netherite', 'prefab:item_sickle_diamond', 'prefab:item_sickle_iron', 'prefab:item_sickle_gold', 'prefab:item_sickle_stone', 'prefab:item_sickle_wood',
  'modern_structure:bag', 'modern_structure:steelaxe', 'modern_structure:knife', 'modern_structure:crowbar', 'slotsmachine:player_shop', 'villagertools:guard',
  'villagertools:darkness', 'chovys_apocalypse_mod:milkbottle', 'chovys_apocalypse_mod:chocolate', 'chovys_apocalypse_mod:proteinbar', 'chovys_apocalypse_mod:cheese', 'chovys_apocalypse_mod:donut',
  'chovys_apocalypse_mod:antibiotics', 'chovys_apocalypse_mod:bandage', 'chovys_apocalypse_mod:lockpick', 'chovys_apocalypse_mod:soda', 'chovys_apocalypse_mod:mre', 'chovys_apocalypse_mod:cloth',
  'chovys_apocalypse_mod:policevest_chestplate', 'chovys_apocalypse_mod:brokenwatch', 'simplyswords:dawnquiver', 'simplyswords:riftmane', 'simplyswords:bloodwake', 'simplyswords:chompolotl',
  'knightsheraldry:armet_piece', 'knightsheraldry:arming_sword', 'knightsheraldry:arquebus', 'knightsheraldry:axe', 'knightsheraldry:axe_head', 'knightsheraldry:ball_flail',
  'knightsheraldry:barbute_piece', 'knightsheraldry:bardiche', 'knightsheraldry:bascinet_piece', 'knightsheraldry:bec_de_corbin', 'knightsheraldry:besagews', 'knightsheraldry:bevor',
  'knightsheraldry:billhook', 'knightsheraldry:billhook_head', 'knightsheraldry:bodkin_arrow', 'knightsheraldry:broad_axe', 'knightsheraldry:broadhead_arrow', 'knightsheraldry:burgonet_piece',
  'knightsheraldry:cage_piece', 'knightsheraldry:claymore', 'knightsheraldry:close_helmet_piece', 'knightsheraldry:cloth_arrow', 'knightsheraldry:craftman_spawn_egg', 'knightsheraldry:crooked_axe',
  'knightsheraldry:cuirass_piece', 'knightsheraldry:curved_glaive', 'knightsheraldry:dagger', 'knightsheraldry:dagger_head', 'knightsheraldry:falchion', 'knightsheraldry:falchion_head',
  'knightsheraldry:falling_buffe', 'knightsheraldry:flail', 'knightsheraldry:flamberge', 'knightsheraldry:frogmouth_piece', 'knightsheraldry:glaive', 'knightsheraldry:great_helmet_piece',
  'knightsheraldry:greatsword', 'knightsheraldry:greatsword_head', 'knightsheraldry:guide_book', 'knightsheraldry:halberd', 'knightsheraldry:halberd_head', 'knightsheraldry:hammer',
  'knightsheraldry:hammer_head', 'knightsheraldry:handgonne', 'knightsheraldry:harness_piece', 'knightsheraldry:heavy_crossbow', 'knightsheraldry:kettle_piece', 'knightsheraldry:lance',
  'knightsheraldry:longbow', 'knightsheraldry:longsword', 'knightsheraldry:longsword_head', 'knightsheraldry:mace', 'knightsheraldry:mace_head', 'knightsheraldry:manuscript_armet',
  'knightsheraldry:manuscript_aventail', 'knightsheraldry:manuscript_axe', 'knightsheraldry:manuscript_barbute', 'knightsheraldry:manuscript_barding', 'knightsheraldry:manuscript_bascinet', 'knightsheraldry:manuscript_besagews',
  'knightsheraldry:manuscript_bevor', 'knightsheraldry:manuscript_bodkin', 'knightsheraldry:manuscript_broadhead', 'knightsheraldry:manuscript_burgonet', 'knightsheraldry:manuscript_cage', 'knightsheraldry:manuscript_close_helmet',
  'knightsheraldry:manuscript_cloth', 'knightsheraldry:manuscript_cuirass', 'knightsheraldry:manuscript_cuisses', 'knightsheraldry:manuscript_dagger', 'knightsheraldry:manuscript_falling_buffe', 'knightsheraldry:manuscript_frogmouth',
  'knightsheraldry:manuscript_great_helmet', 'knightsheraldry:manuscript_greatsword', 'knightsheraldry:manuscript_greaves', 'knightsheraldry:manuscript_halberd', 'knightsheraldry:manuscript_hammer', 'knightsheraldry:manuscript_harness',
  'knightsheraldry:manuscript_kettle', 'knightsheraldry:manuscript_longsword', 'knightsheraldry:manuscript_mace', 'knightsheraldry:manuscript_maximilian', 'knightsheraldry:manuscript_morion', 'knightsheraldry:manuscript_nasal',
  'knightsheraldry:manuscript_pitchfork', 'knightsheraldry:manuscript_plackart', 'knightsheraldry:manuscript_rim_guards', 'knightsheraldry:manuscript_sabatons', 'knightsheraldry:manuscript_sallet', 'knightsheraldry:manuscript_spaulders',
  'knightsheraldry:manuscript_spear', 'knightsheraldry:manuscript_swallowtail', 'knightsheraldry:manuscript_sword', 'knightsheraldry:manuscript_tassets', 'knightsheraldry:manuscript_visor', 'knightsheraldry:maximilian_piece',
  'knightsheraldry:morion_piece', 'knightsheraldry:morning_star', 'knightsheraldry:nasal_piece', 'knightsheraldry:pike', 'knightsheraldry:pitchfork', 'knightsheraldry:pitchfork_head',
  'knightsheraldry:poleaxe', 'knightsheraldry:polehammer', 'knightsheraldry:rapier', 'knightsheraldry:rapier_head', 'knightsheraldry:rim_guards', 'knightsheraldry:sallet_piece',
  'knightsheraldry:scimitar', 'knightsheraldry:spaulders_piece', 'knightsheraldry:spear', 'knightsheraldry:spear_head', 'knightsheraldry:spiked_mace', 'knightsheraldry:stiletto',
  'knightsheraldry:stiletto_head', 'knightsheraldry:straight_crooked_axe', 'knightsheraldry:swallowtail_arrow', 'knightsheraldry:sword', 'knightsheraldry:sword_head', 'knightsheraldry:v_longsword',
  'knightsheraldry:v_sword', 'knightsheraldry:visor', 'knightsheraldry:war_hammer', 'knightsheraldry:wardart', 'knightsheraldry:wooden_lance', 'knightsheraldry:zweihander',
  'stoneycore:black_powder', 'stoneycore:smithing_hammer', 'stoneycore:blueprint', 'stoneycore:manuscript', 'stoneycore:hot_iron', 'stoneycore:tongs',
  'stoneycore:tongs_with_item', 'stoneycore:ignited', 'stoneycore:craftman_anvil', 'vinery:dark_cherry_barrel', 'vinery:dark_cherry_beam', 'vinery:dark_cherry_big_table',
  'vinery:dark_cherry_boat', 'vinery:dark_cherry_button', 'vinery:dark_cherry_cabinet', 'vinery:dark_cherry_chair', 'vinery:dark_cherry_chest_boat', 'vinery:dark_cherry_door',
  'vinery:dark_cherry_drawer', 'vinery:dark_cherry_fence', 'vinery:dark_cherry_fence_gate', 'vinery:dark_cherry_floorboard', 'vinery:dark_cherry_hanging_sign', 'vinery:dark_cherry_pressure_plate',
  'vinery:dark_cherry_shelf', 'vinery:dark_cherry_sign', 'vinery:dark_cherry_slab', 'vinery:dark_cherry_stairs', 'vinery:dark_cherry_table', 'vinery:dark_cherry_trapdoor',
  'vinery:applesauce', 'vinery:apple_bag', 'vinery:cherry_bag', 'vinery:coarse_dirt_slab', 'vinery:dirt_path_slab', 'vinery:dirt_slab',
  'vinery:grass_slab', 'vinery:stackable_log', 'vinery:vinery_standard', 'vinery:window', 'vinery:window_block', 'vinery:straw_hat',
  'vinery:winemaker_apron', 'vinery:winemaker_boots', 'vinery:winemaker_leggings', 'vinery:mule_spawn_egg', 'vinery:wandering_winemaker_spawn_egg', 'vinery:grapevine_pot',
  'vinery:apple_mash', 'vinery:apple_juice', 'vinery:wine_bottle', 'vinery:red_grapejuice', 'vinery:red_jungle_grapejuice', 'vinery:red_savanna_grapejuice', 'vinery:red_taiga_grapejuice', 'vinery:white_grapejuice', 'vinery:white_jungle_grapejuice', 'vinery:white_savanna_grapejuice', 'vinery:white_taiga_grapejuice', 'mapperbase:iron_plate', 'mapperbase:iron_rod', 'mapperbase:pig_iron_chunk',
  'mapperbase:raw_steel', 'mapperbase:raw_steel_block', 'mapperbase:steel_axe', 'mapperbase:steel_block', 'mapperbase:steel_boots', 'mapperbase:steel_button',
  'mapperbase:steel_chestplate', 'mapperbase:steel_fence', 'mapperbase:steel_fence_gate', 'mapperbase:steel_helmet', 'mapperbase:steel_hoe', 'mapperbase:steel_horse_armor',
  'mapperbase:steel_ingot', 'mapperbase:steel_leggings', 'mapperbase:steel_nugget', 'mapperbase:steel_pickaxe', 'mapperbase:steel_plate', 'mapperbase:steel_pressure_plate',
  'mapperbase:steel_shovel', 'mapperbase:steel_slab', 'mapperbase:steel_stairs', 'mapperbase:steel_sword', 'mapperbase:steel_wall', 'mapperbase:rivet',
  'mapperbase:steel_rod', 'mapperbase:flatter_hammer', 'mapperbase:reinforced_flatter_hammer'
];

var WFLC_KINDS = [
  ['minecraft:swords', 'tconstruct:sword'], ['c:tools/sword', 'tconstruct:sword'],
  ['minecraft:pickaxes', 'tconstruct:pickaxe'], ['c:tools/pickaxe', 'tconstruct:pickaxe'],
  ['minecraft:axes', 'tconstruct:hand_axe'], ['c:tools/axe', 'tconstruct:hand_axe'],
  ['minecraft:shovels', Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:shovel' : 'tconstruct:mattock'],
  ['minecraft:hoes', Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:hoe' : 'tconstruct:kama'],
  ['c:tools/crossbow', 'tconstruct:crossbow'], ['c:tools/bow', 'tconstruct:longbow']
];
// first word in the item's name that matches decides the head material
var WFLC_MATS = [
  // 12-23 (user): loot weapons were too good - nothing converts to above steel any more; 12-25: diamond class = steel too
  [/netherite|ancient|nether_star|cobalt|mythril|titanium|tungsten/, 'tconstruct:steel'],
  [/diamond|obsidian/, 'tconstruct:steel'],
  [/steel|bronze|iron|silver|lead|nickel|aluminum|platinum|electrum|invar|constantan|zinc|brass|osmium/, 'tconstruct:iron'],
  [/gold|golden|rose/, 'tconstruct:rose_gold'], [/copper/, 'tconstruct:copper'], [/flint/, 'tconstruct:flint'],
  [/bone/, 'tconstruct:bone'], [/stone|rock|granite|diorite|andesite|deepslate/, 'tconstruct:rock'],
  [/wood|wooden|plank|bamboo/, 'tconstruct:wood']
];

function wflcConvert(stack) {
  try {
    if (!stack || stack.isEmpty()) return null;
    if (typeof wftcConvert === 'function') {
      var v = wftcConvert(stack);   // vanilla tools, bows, crossbows
      if (v) return v;
    }
    var id = String(stack.id);
    if (id.indexOf('minecraft:') === 0) return null;
    if (typeof wftcPlain === 'function' && !wftcPlain(stack)) return null;
    if (!stack.hasTag('warfactions:non_tinkers_tools')) return null;
    var path = id.split(':')[1], tool = null, i;
    if (/spear|javelin|lance|halberd|glaive|mace|hammer|club|staff|scythe|sickle|paxel|katana|rapier|dagger|knife|trident/.test(path)) return null;
    for (i = 0; i < WFLC_KINDS.length && !tool; i++) if (stack.hasTag(WFLC_KINDS[i][0])) tool = WFLC_KINDS[i][1];
    if (!tool) return null;
    var head = 'tconstruct:iron';
    for (i = 0; i < WFLC_MATS.length; i++) if (WFLC_MATS[i][0].test(path)) { head = WFLC_MATS[i][1]; break; }
    if (tool === 'tconstruct:longbow' || tool === 'tconstruct:crossbow') head = 'tconstruct:wood';
    var out = wfTcTool(tool, head, 'tconstruct:wood');
    if (!out) return null;
    try {
      if (stack.maxDamage > 0 && out.maxDamage > 0 && stack.damageValue > 0)
        out.setDamageValue(Math.min(out.maxDamage - 1, Math.floor(stack.damageValue / stack.maxDamage * out.maxDamage)));
    } catch (err) {}
    return out;
  } catch (err) { return null; }
}

var WFLC_AETHER_PIECES = ['helmet', 'chestplate', 'leggings', 'boots', 'gloves'];
function wflcSet(ns, set, extra) {
  return WFLC_AETHER_PIECES.concat(extra || []).map(function (p) { return ns + ':' + set + '_' + p; });
}
var WFLC_AETHER_METAL = [
  [wflcSet('aether', 'neptune'), 'aether_treasure_reforging:neptune_mesh'],
  [wflcSet('aether', 'valkyrie', ['pickaxe', 'axe', 'shovel', 'hoe']), 'aether_treasure_reforging:valkyrum_ingot'],
  [wflcSet('aether', 'phoenix'), 'aether_treasure_reforging:pyral_ingot'],
  [wflcSet('deep_aether', 'stormforged'), 'deep_aether:squall_plate']
];

LootJS.modifiers(function (event) {
  var mod = event.addTableModifier(/.*/);
  var n = 0;
  // only ids that still exist: one unknown id makes LootJS drop this whole modifier (seen: vectorbots:armor_plate_1)
  WFLC_GONE.forEach(function (id) { if (!Item.exists(id)) return; try { mod.removeLoot(id); n++; } catch (err) {} });
  // 12-16: the hidden Aether treasure armour was the only source of the upgrade metals (Aether Treasure Reforging smelts a
  // found piece into one mesh / ingot, Deep Aether a stormforged piece into one squall plate). Each piece now arrives in
  // loot as that metal instead of vanishing; valkyrie tools too (they would otherwise turn into plain Tinkers tools).
  WFLC_AETHER_METAL.forEach(function (row) {
    if (!Item.exists(row[1])) return;
    row[0].forEach(function (id) {
      if (!Item.exists(id)) return;
      try { mod.modifyLoot(id, function (stack) { return Item.of(row[1], 1); }); }
      catch (err) { console.warn('[wf_loot_cleanup] aether metal ' + id + ': ' + err); }
    });
  });
  // 12-15: hidden Aether armour, gloves and tool sets (tag from wf_no_straggler_gear.js)
  try { mod.removeLoot('#warfactions:aether_gear_gone'); } catch (err) { console.warn('[wf_loot_cleanup] aether gear: ' + err); }
  try { mod.modifyLoot('#warfactions:non_tinkers_tools', function (stack) { return wflcConvert(stack) || stack; }); }
  catch (err) { console.warn('[wf_loot_cleanup] tool swap: ' + err); }
  try {
    // 2027-01-01: the pattern has to match the whole id; without the .* it matched nothing and emeralds stayed emeralds
    var chests = event.addTableModifier(/^[a-z0-9_.-]+:chests\/.*$/);
    chests.modifyLoot('minecraft:emerald', function (stack) { return Item.of('numismatics:bevel', stack.count); });
    chests.modifyLoot('minecraft:emerald_block', function (stack) { return Item.of('numismatics:cog', stack.count); });
  } catch (err) { console.warn('[wf_loot_cleanup] emeralds: ' + err); }
  console.info('[wf_loot_cleanup] ' + n + ' removed items kept out of loot; non-Tinkers tools swap in loot');
});

// chests filled before this (and anything a structure placed without a loot table)
PlayerEvents.chestOpened(function (event) {
  var inv;
  try { inv = event.inventory; } catch (err) { return; }
  if (!inv) return;
  try {
    for (var i = 0; i < inv.containerSize; i++) {
      var s = inv.getItem(i);
      if (!s || s.isEmpty() || String(s.id).indexOf('minecraft:') === 0) continue;   // vanilla ones: wf_tool_convert.js
      if (s.hasTag('warfactions:aether_gear_gone')) { inv.setItem(i, Item.empty); continue; }
      var conv = wflcConvert(s);
      if (conv) inv.setItem(i, conv);
    }
  } catch (err) {}
});

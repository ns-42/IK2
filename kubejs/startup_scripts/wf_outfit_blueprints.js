// WarFactions (WF6): outfit blueprint items (recipes and stonecutting: server_scripts/wf_outfit_blueprints.js).
StartupEvents.registry('item', function (event) {
  event.create('workwear_blueprint').displayName('Workwear Blueprint').rarity('common')
    .tooltip(Text.gray('Cut in a stonecutter into one piece of cleaner, construction, chef, welder, miner or supermarket workwear.'));
  event.create('pirate_blueprint').displayName('Pirate Outfit Blueprint I').rarity('common')
    .tooltip(Text.gray('Cut in a stonecutter into one tier 1 pirate, corsair or sailor piece, a skull mask, or merchant and crew clothing.'));
  event.create('pirate_blueprint_2').displayName('Pirate Outfit Blueprint II').rarity('common')
    .tooltip(Text.gray('Cut in a stonecutter into one tier 2 piece of pirate, corsair or sailor clothing.'));
  event.create('pirate_blueprint_3').displayName('Pirate Outfit Blueprint III').rarity('common')
    .tooltip(Text.gray('Cut in a stonecutter into one tier 3 piece of pirate, corsair or sailor clothing.'));
});

// WarFactions (WF6): the Adventurers' Guild. Two villager jobs that work out of the guild halls in Integrated Villages
// (structures in kubejs/data/wf_guild, pools in kubejs/data/integrated_villages):
//   Guild Registrar   - job block: Guild Ledger Desk. Signs players up (server_scripts/wf_guild.js); quest boards
//                       refuse anyone who has not registered.
//   Guild Quartermaster - job block: Guild Trade Counter. Buys monster parts for Numismatics coins.
//   Merchants' Clerk  - job block: Merchants' Ledger. Merchants' Guild buy-in (1 crown) and rank.
//   Guild Merchant    - job block: Merchant's Stall. Sells delivery and logistics goods for coins.
// Rhino: var only.
StartupEvents.registry('block', function (event) {
  event.create('guild_ledger_desk').displayName('Guild Ledger Desk')
    .woodSoundType().hardness(2.5).resistance(2.5).tagBlock('minecraft:mineable/axe')
    .parentModel('minecraft:block/cube_bottom_top')
    .textures({ top: 'minecraft:block/lectern_top', bottom: 'minecraft:block/spruce_planks',
      side: 'minecraft:block/lectern_sides', particle: 'minecraft:block/spruce_planks' });
  event.create('guild_trade_counter').displayName('Guild Trade Counter')
    .woodSoundType().hardness(2.5).resistance(2.5).tagBlock('minecraft:mineable/axe')
    .parentModel('minecraft:block/cube_bottom_top')
    .textures({ top: 'minecraft:block/dark_oak_planks', bottom: 'minecraft:block/dark_oak_planks',
      side: 'minecraft:block/stripped_dark_oak_log', particle: 'minecraft:block/dark_oak_planks' });
  event.create('merchant_ledger').displayName("Merchants' Ledger")
    .woodSoundType().hardness(2.5).resistance(2.5).tagBlock('minecraft:mineable/axe')
    .parentModel('minecraft:block/cube_bottom_top')
    .textures({ top: 'minecraft:block/lectern_top', bottom: 'minecraft:block/dark_oak_planks',
      side: 'minecraft:block/cartography_table_side1', particle: 'minecraft:block/dark_oak_planks' });
  event.create('merchant_stall').displayName("Merchant's Stall")
    .woodSoundType().hardness(2.5).resistance(2.5).tagBlock('minecraft:mineable/axe')
    .parentModel('minecraft:block/cube_bottom_top')
    .textures({ top: 'minecraft:block/barrel_top', bottom: 'minecraft:block/spruce_planks',
      side: 'minecraft:block/barrel_side', particle: 'minecraft:block/spruce_planks' });
  // Merchants' Guild request board (server_scripts/wf_merchant_requests.js). 12-15: looks like Mebahel's quest board
  // (its model, two blocks tall); the invisible top half is placed / removed with it (wf_request_board_parts.js).
  var WFG_QB_TEX = 'mebahelrpgrquest:block/quest_board_texture_packstyle_logs_border';
  event.create('merchant_request_board', 'cardinal').displayName("Merchants' Request Board")
    .woodSoundType().hardness(2.5).resistance(2.5).tagBlock('minecraft:mineable/axe')
    .notSolid().renderType('cutout').box(0, 0, 0, 16, 16, 7, true)
    .parentModel('mebahelrpgrquest:block/quest_board')
    .textures({ side: WFG_QB_TEX, front: WFG_QB_TEX, particle: WFG_QB_TEX })
    .item(function (i) { i.parentModel('mebahelrpgrquest:item/quest_board'); });
  event.create('merchant_request_board_top', 'cardinal').displayName("Merchants' Request Board")
    .woodSoundType().hardness(2.5).resistance(2.5).tagBlock('minecraft:mineable/axe')
    .notSolid().renderType('cutout').box(0, 0, 0, 16, 16, 7, true).noItem().noDrops()
    .parentModel('kubejs:block/wf_empty')
    .textures({ side: WFG_QB_TEX, front: WFG_QB_TEX, particle: WFG_QB_TEX });
});

StartupEvents.registry('item', function (event) {
  event.create('guild_charter').displayName("Adventurers' Guild Charter").maxStackSize(1)
    .texture('kubejs:item/guild_charter');   // WF6 2026-12-13: own art (rolled charter, red wax seal)
});

StartupEvents.registry('point_of_interest_type', function (event) {
  event.create('guild_registrar').block('kubejs:guild_ledger_desk').maxTickets(1).validRange(1);
  event.create('guild_quartermaster').block('kubejs:guild_trade_counter').maxTickets(1).validRange(1);
  event.create('merchant_clerk').block('kubejs:merchant_ledger').maxTickets(1).validRange(1);
  event.create('guild_merchant').block('kubejs:merchant_stall').maxTickets(1).validRange(1);
});

StartupEvents.registry('villager_profession', function (event) {
  event.create('guild_registrar').poiType('kubejs:guild_registrar');
  event.create('guild_quartermaster').poiType('kubejs:guild_quartermaster');
  event.create('merchant_clerk').poiType('kubejs:merchant_clerk');
  event.create('guild_merchant').poiType('kubejs:guild_merchant');
});

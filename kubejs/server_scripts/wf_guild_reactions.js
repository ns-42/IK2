// WarFactions (WF6), 2026-12-22: villagers react to your standing in the Adventurers' Guild.
//  - Walk up to a villager (6 blocks) and now and then they say something: strangers, new members (F, E), proven
//    adventurers (D, C), veterans (B, A) and S-ranks each get their own lines. Guards and archers, the knights, the Registrar, the
//    Quartermaster, hired blades, the merchants' staff and ordinary folk all speak differently; members of the
//    Merchants' Guild get lines of their own from traders, who also remark on their merchant rank. Children gape at A and S ranks.
//  - Outlaws (2026-12-24): MCA Mob Compatibility draws pillagers, vindicators, evokers, illusioners and witches as MCA
//    people without a trade, so they used to say the townsfolk's lines. Its tag mcamobcompat_hostile tells them apart:
//    they have their own lines only (outlaw / witch, and yield once they have surrendered), from further away, and also
//    in a fight; the better your rank, the more they panic. They never cheer a promotion. MCA's own outlaws use the same.
//  - In a fight (2026-12-26) outlaws, witches and the knights shout from WFGR_FIGHT. Guards, archers and adventurers use MCA's own
//    battle cries: villager.attack/1-36 in kubejs/assets/mca_dialogue/lang/en_us.json.
//  - When you go up a rank, up to three people nearby congratulate you.
//  - The Quartermaster asks for fewer monster parts from D-Rank up (wfgrPrices, called by wf_guild.js).
// One line per player every 40 s at most, each villager speaks once per half day. Everything runs on the server and
// goes out as a chat line only the player sees, in the same "Name: text" shape as MCA Conversations. No client files.
// Admin test command: /wfguildtest points <n> | member <0|1> | say | promote | show    Rhino: var only, prefix WFGR.
var $WfgrMCA = null;
try { $WfgrMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA'); } catch (e) { console.warn('[wf_guild_reactions] MCA not loaded'); }
var $WfgrRegs = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfgrIAT = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType');

var WFGR_RADIUS = 6, WFGR_EVERY = 40, WFGR_CHANCE = 0.45;     // blocks, ticks between looks, chance per look
var WFGR_PLAYER_GAP = 800, WFGR_VILLAGER_GAP = 12000;         // ticks
var WFGR_LETTERS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
var WFGR_DISCOUNT = [0, 0, 5, 8, 12, 16, 20];                 // percent fewer parts asked, by rank F..S
var WFGR_OUT_RADIUS = 16, WFGR_OUT_GAP = 300;                  // outlaws shout from further off and more often
var WFGR_BAD = { outlaw: true, witch: true, yield: true };
var $WfgrMob = null;
try { if (Platform.isLoaded('mcamobcompat')) $WfgrMob = Java.loadClass('dev.otectus.mcamobcompat.api.MobCompatibilityAPI'); } catch (e) { console.warn('[wf_guild_reactions] mob compat api: ' + e); }
var WFGR_LAST = {}, WFGR_SPOKE = {}, WFGR_PICK = {};

// lines[role][bucket]; bucket: 0 stranger, 1 F-E, 2 D-C, 3 B-A, 4 S. %P player, %R rank letter
var WFGR_LINES = {
  folk: [
    ['New face. If it\'s work you want, ask for the Registrar in a tavern village.', 'Mind the road after dark. It isn\'t ours any more.', 'You carry a blade but no charter. Sellsword?', 'Boards are full of notices and there\'s nobody to take them.'],
    ['That\'s a fresh charter. The ink\'s still wet!', 'Guild, are you? Then start with the dead by the mill road.', 'Everyone starts at %R-Rank. Not everyone finishes there.', 'My cousin signed on with the guild too. Bring your boots back, at least.'],
    ['%R-Rank, aren\'t you? We sleep better for it.', 'I heard about your last contract. Well done.', 'Good to see a guild badge that\'s been in the rain a few times.', 'If the wolves come back, I\'m sending for you.'],
    ['Make way, that\'s %P. %R-Rank!', 'You\'re the one they talk about at the tavern.', 'My boy wants to be you. I told him to finish his chores first.', 'With you in town the gates could stand open. They won\'t, but they could.'],
    ['%P... the S-Rank. In our street!', 'They say you hunt dragons as others hunt rabbits.', 'I\'ll tell my grandchildren you stood right there.', 'Bless you, %P. There\'s a warm meal at any door here.']
  ],
  // the watch and the knights look after the village; contracts, charters and notices are the guild's talk (2026-12-25)
  guard: [
    ['Keep your weapon low inside the walls, stranger.', 'Trouble outside is ours. Trouble inside is yours to answer for.', 'Lamps are lit, gate\'s watched. Move along.', 'Travelling alone? Be indoors before dark.', 'I\'ve walked this street a thousand times. I\'d notice if you took something.'],
    ['Mind the dark corners past the last lamp.', 'Quiet watch so far. I\'d like to keep it that way.', 'If you hear the bell, get behind a door and stay there.', 'These boots are killing me, and the shift\'s only half done.', 'Still in one piece? Good. Keep it so.'],
    ['Good to see you back. The road\'s been restless.', 'Seen anything out there I should tell the others about?', 'I\'d stand a watch with you, and I don\'t say that often.', 'We\'re short on the east side tonight. Just so you know.'],
    ['Straighten up, that\'s %P!', 'The wall is yours if you want it, %P.', 'You\'re staying the night? Then I\'ll sleep for once.', 'The others won\'t believe I spoke to you.'],
    ['Attention! %P is here!', 'If you walk the wall tonight, the men will sing about it.', 'I\'ve seen you fight. I\'d not want to be the dragon.', 'Nothing will come near this village tonight. Nothing with ears, anyway.']
  ],
  knight: [
    ['Peace on you, traveller. Keep it, and we\'ll have no quarrel.', 'This village is under my protection. Remember that.', 'State your business, or simply enjoy the day. Both are allowed.', 'The plate is heavy. The oath is heavier.', 'Draw steel here and you\'ll meet mine.'],
    ['Young blood. Keep your guard up and your feet under you.', 'Courage is common. Patience is what keeps you alive.', 'I swore to hold this village. So far, it holds.', 'Watch the shoulders, not the blade. It will save your life one day.', 'A clean sword is a good habit. I see you\'ve started.'],
    ['Well met. You carry yourself like someone who\'s been tested.', 'The people here speak kindly of you. That\'s worth more than gold.', 'Should the bell ring, I\'d be glad of you at my side.', 'You\'ve earned your scars. Wear them well.'],
    ['%P. The honour is mine.', 'My sword stands beside yours, %P. Say the word.', 'I trained under great knights. Few of them had your name for it.', 'They tell your deeds to the squires here, %P.'],
    ['%P! I\'d kneel, but in these greaves I\'d never get up again.', 'In all my years under arms, I never thought I\'d meet you, %P.', 'A dragon\'s bane, in our little village. The gate stands open to you.', 'Songs will outlive us both, %P. Yours will be the longer one.']
  ],
  registrar: [
    ['No name in my ledger, no contract on my board. It\'s five bevels to sign. Ask me under Talk.', 'Thinking of joining? The ledger is open and the fee is five bevels.'],
    ['%P, %R-Rank. Finish a few contracts and I\'ll sharpen a new pen for you.', 'Read the notice twice before you take it, %P. The rank is on it for a reason.'],
    ['Ah, %P. %R-Rank, and your page is filling up nicely.', 'There\'s harder work on the board now, %P. You\'ve earned the look of it.'],
    ['%P! I had to start a second page for you.', 'The hall goes quiet when you read the board, %P. Had you noticed?'],
    ['S-Rank. There\'s nothing above it, %P. I checked the ledger twice.', 'The dragon notices are yours, %P. Nobody else may touch them.']
  ],
  quartermaster: [
    ['Bones, hides, fangs: I buy them all, charter or not. The guild rate comes with rank.', 'You\'ve something\'s blood on you. Got the rest of it?'],
    ['Bring me what they drop, recruit. It adds up faster than you\'d think.', 'Bring parts, take coin. Reach D-Rank and I\'ll shave the count for you.'],
    ['%R-Rank rate for you: I ask for a little less in every bundle.', 'You bring them in cleaner than most, %P. I remember that in the price.'],
    ['At %R-Rank I count generously. Put it on the counter, %P.', 'Whatever you\'ve killed, %P, I want it before the others see it.'],
    ['Best rate in the house, %P. Dragon parts to the left, please.', 'S-Rank. If it had scales, name it and I\'ll find the coin.']
  ],
  blade: [
    ['You hire, or you just look?', 'I\'ve a charter. You\'ve a nice hat. We\'re not the same.'],
    ['New? Watch your left, everyone forgets the left.', 'First contracts are the worst. Then come the others.'],
    ['%R-Rank. Hm. Buy me an ale and I\'ll tell you where the good notices go.', 'We should take a warband notice together some day.'],
    ['Didn\'t think I\'d drink in the same hall as %P.', '%R-Rank, and still taking contracts. Respect.'],
    ['There are seven ranks. You\'re the reason for the last one, %P.', 'If you ever need a second sword, %P, I\'m free. I\'ll make myself free.']
  ],
  trader: [
    ['The Merchants\' Guild sells seats, not favours. One crown.', 'Goods need carrying, but only members carry ours.'],
    ['An adventurer in the merchants\' corner? Mind the scales.', 'Swords guard the wagons. Coin moves them.'],
    ['We\'ve had fewer wagons lost since your sort took the road contracts.', 'With you as escort I could insure twice the cargo, %P.'],
    ['For %P the cellar is open.', 'Your name on a cargo is worth more than a lock, %P.'],
    ['An S-Rank at my stall. Word will travel, and so will my prices.', 'Say you shop here, %P. I\'ll have it painted on the sign.']
  ],
  outlaw: [
    ['Purse on the ground and nobody bleeds.', 'Lost, are you? Good.', 'You\'ve got something I want.', 'Nobody out here will hear you shout.', 'Nice boots. I\'ll wait until you\'re done with them.',
     'You should have kept walking.', 'Oh, this is my lucky day.', 'Empty your pockets. Slowly.', 'Don\'t make this harder than it has to be.', 'What have we here?', 'Look at that, a volunteer.', 'You don\'t look so tough.'],
    ['Ha! The guild sends us children now?', 'An %R-Rank! Somebody hold my drink.', 'Fresh charter. That\'ll fetch a coin or two.', 'Go home, recruit. Last chance.', 'They wrote your name in a book, did they? We\'ll cross it out.'],
    ['Guild badge! Spread out, spread out!', 'This one\'s %R-Rank. Don\'t go in alone.', 'You\'re the one who broke up the camp by the ford.', 'Careful, lads. That blade\'s been used.', 'There\'s a price on you, adventurer. Not a big one. Yet.'],
    ['%R-Rank! Who let %P get this close?', 'That\'s %P. Oh, that is really %P.', 'Nobody said the guild would send %P!', 'Shields up! Do we have shields? Why don\'t we have shields?', 'I\'m not paid enough for %R-Rank trouble.', 'Hold the line! ...Why am I the only one in the line?'],
    ['It\'s %P! S-Rank! RUN!', 'No. No, no, no. Not the S-Rank.', 'That one kills DRAGONS! What do you want me to do with a crossbow?!', 'I have a family! I left them for this, but I have one!',
     'Tell the captain I quit! Tell him yourself!', 'Shoot! Keep shooting! Why is it still walking?!', 'We robbed one cart! ONE CART!', 'Maybe if we stand very still...', 'I told you the guild would notice. I TOLD you!',
     'You first. No, you first! I insist!', 'Mother was right about this job!', 'Is it too late to be a farmer?!']
  ],
  witch: [
    ['Come closer, dear. I\'m short one ingredient.', 'Do hold still. It only stings until it doesn\'t.', 'You smell like supper.'],
    ['A little guild charm? How sweet. It won\'t help.', 'An %R-Rank. Barely enough for the broth.', 'Drink this, recruit. Go on.'],
    ['An adventurer! The bones are always stronger.', 'I\'ve boiled better than you, %R-Rank.', 'Keep your sword away from my kettle!'],
    ['%P? Here? Oh, that\'s not in the cards at all.', 'I drew the Tower three times this morning. I should have listened.', 'Back, %R-Rank! I have bottles and I am very upset!'],
    ['S-Rank! Where\'s the invisibility? WHERE\'S THE INVISIBILITY?!', 'I sell cough syrup! It\'s cough syrup, I swear!', 'I foresaw this. I foresaw it and I STILL came to work.', 'Not the cat! Take the hut, take the kettle, not the cat!',
     'I drank the wrong one. Oh, I drank the wrong one!', 'A dragon couldn\'t manage you and I\'ve got a STICK.']
  ],
  yield: [
    ['I\'ve put it down. See? Down.', 'You\'ve won. Get it over with or let me up.'],
    ['Beaten by an %R-Rank. Don\'t tell the others.', 'All right, all right! I yield.'],
    ['I yield. You fight better than the captain said.', 'My weapon\'s down, adventurer. I mean it.'],
    ['I yielded to %P. There\'s no shame in that. Is there?', 'Whatever the guild asks, I\'ll tell them.'],
    ['I\'m alive. I met %P and I\'m ALIVE.', 'I\'ll be good. I\'ll plant turnips. I LOVE turnips.', 'My knees gave up before I did, S-Rank.', 'Can I say I lasted a whole minute? Please?']
  ],
  child: [null, null, null,
    ['Is that a real %R-Rank? Can I hold the sword?', 'I\'m going to join the guild too. When I\'m eight.'],
    ['It\'s %P! It\'s really %P!', 'Did the dragon breathe on you? Did it hurt?']
  ]
};
// said in the middle of a fight, whatever the player's rank and wherever it is (2026-12-26): [0] anyone, the rest by role.
// Keep them true anywhere: nothing about roads, walls or whose land it is.
var WFGR_FIGHT = {
  any: ['Bring it on!', 'Is that all you\'ve got?', 'Come on, then!', 'You\'ll have to do better than that!', 'You picked the wrong fight!', 'I\'ve had worse!', 'This ends here!', 'Try that again!', 'Stand still, will you!', 'Now you\'ve done it!'],
  outlaw: ['I\'m going to enjoy this!', 'Don\'t bleed on it, I want to sell that!', 'You call that a swing?', 'Drop it and we\'ll make it quick!', 'You\'re only making this worse!', 'You\'ll wish you\'d just paid!', 'Aim for the legs!', 'Don\'t let this one get away!', 'I saw it first! The purse is mine!', 'Keep at it, they\'re tiring!', 'Go down already!', 'That was my good arm!'],
  witch: ['Catch!', 'Hold your breath, dear!', 'Hold still, this one\'s expensive!', 'Oh, that one wasn\'t even labelled!', 'You\'ll be soup by supper!', 'I\'ve a bottle for every bone in you!', 'Hee! That\'ll itch for a week!', 'Shoo! Shoo!'],
  knight: ['Behind me!', 'Hold fast!', 'By my oath, you\'ll fall!', 'Steel to steel, then!', 'Shield up, feet planted!', 'Yield, or fall!', 'You\'ll go no further!', 'I\'ll hold this one!', 'Not one step back!', 'Have at you!']
};
var WFGR_SEAT = ['A seat in the Merchants\' Guild suits you. Deliveries are up on the Merchants\' Board.', 'Guild seal, good. The next village is short of metal, as ever.', 'Colleague! Ingots, sheets, bread: whatever you can carry, somebody is waiting for it.'];
// traders also notice your Merchants' Guild rank (2026-12-22): [0] Rookie, Apprentice; [1] Reliable, Express, Veteran;
// [2] Elite, Master. %M = the rank as the board says it ("Veteran Merchant")
var WFGR_MRANK = [
  ['A %M. Everyone starts with a light cart, %P.', 'New seal on that satchel. Keep filling requests and it will darken.',
   '%M, is it? The board always has work for a fresh back.', 'A %M should start with bread and nails. Nobody argues over bread and nails.',
   'First season in the guild, %P? Deliver early and they remember your name.', 'We were all a %M once. I still have the blisters.'],
  ['A %M. The board speaks well of you, %P.', '%M already? Your deliveries keep my shelves honest.',
   'I hear a %M took the last metal request. That was you, wasn\'t it?', 'You\'re the %M from the board. My cousin two villages over says thanks.',
   'A %M at the door means the week will balance. Come in, %P.', 'They don\'t hand that seal out for nothing. Good roads, %P.',
   'A %M carrying their own crates? Stay that way.'],
  ['Wow. A %M, at my counter.', 'A %M! Half the valley eats because of your wagons, %P.',
   'Stand up straight, lad, that\'s a %M. What can I do for you, %P?', 'I\'ve only met two with that seal. You\'re the first %M who said hello.',
   'A %M, here? I\'d have swept the floor.', 'Is it true a %M never pays the road toll? No, don\'t tell me. Let me believe it.',
   '%P, the %M! Wait there, my wife won\'t believe me.', 'When a %M buys from you, you put it on the sign. May I?']
];
function wfgrMerchantLines(player) {
  var i = 0, name = '';
  try { if (typeof wfmRank === 'function') i = wfmRank(player); } catch (e) { }
  try { if (typeof WFM_RANKS !== 'undefined' && WFM_RANKS[i]) name = WFM_RANKS[i] + ' Merchant'; } catch (e2) { }
  if (!name) return null;
  var list = WFGR_MRANK[i >= 5 ? 2 : (i >= 2 ? 1 : 0)], out = [];
  for (var k = 0; k < list.length; k++) out.push(list[k].split('%M').join(name));
  return out;
}
var WFGR_CHEER = ['%R-Rank! Did you hear? %P made %R-Rank!', 'Well earned, %P. %R-Rank!', 'Drinks for %P, %R-Rank of the guild!', 'I said you\'d make %R-Rank. Ask anyone.'];

function wfgrRankIdx(player) {
  try { if (typeof wfrRankIndex === 'function') return wfrRankIndex(player.persistentData.getInt('wf_guild_points')); } catch (e) { }
  return 0;
}
function wfgrIsMember(player) { return player.persistentData.getBoolean('wf_guild_member') === true; }
function wfgrBucket(player) {
  if (!wfgrIsMember(player)) return 0;
  var r = wfgrRankIdx(player);
  return r >= 6 ? 4 : r >= 4 ? 3 : r >= 2 ? 2 : 1;
}
// '' = an ordinary person; else which kind of outlaw this is
function wfgrBadRole(v) {
  try {
    if (!v.getTags().contains('mcamobcompat_hostile')) return '';
    if (!$WfgrMob) return 'outlaw';
    if ($WfgrMob.isCalmlySurrendered(v)) return 'yield';
    var a = $WfgrMob.characterActor(v);
    return a.isPresent() && String(a.get().type).indexOf('witch') >= 0 ? 'witch' : 'outlaw';
  } catch (e) { return 'outlaw'; }
}
// a Guard Villagers knight, seen through the MCA person Mob Compatibility keeps for him
function wfgrIsKnight(v) {
  try {
    if (!$WfgrMob) return false;
    var a = $WfgrMob.characterActor(v);
    return a.isPresent() && String(a.get().type).indexOf('guardvillagers') >= 0;
  } catch (e) { return false; }
}
// who this person is fighting (Mob Compatibility: the real pillager or knight behind the MCA person), or null
function wfgrFoe(v) {
  try { if ($WfgrMob) { var a = $WfgrMob.characterActor(v); if (a.isPresent() && a.get().getTarget) return a.get().getTarget(); } } catch (e) { }
  try { return v.getTarget(); } catch (e2) { return null; }
}
function wfgrFightLines(role) { return WFGR_FIGHT[role] && role !== 'any' ? WFGR_FIGHT.any.concat(WFGR_FIGHT[role]) : null; }
function wfgrRole(v) {
  var bad = wfgrBadRole(v);
  if (bad) return bad;
  try { if (v.isBaby()) return 'child'; } catch (e) { }
  var p = String($WfgrRegs.VILLAGER_PROFESSION.getKey(v.getVillagerData().getProfession()));
  if (p === 'mca:child') return 'child';
  if (p === 'mca:guard' || p === 'mca:archer' || p === 'mca:warrior') return wfgrIsKnight(v) ? 'knight' : 'guard';
  if (p === 'kubejs:guild_registrar') return 'registrar';
  if (p === 'kubejs:guild_quartermaster') return 'quartermaster';
  if (p === 'mca:guild_adventurer' || p === 'mca:mercenary') return 'blade';
  if (p === 'kubejs:merchant_clerk' || p === 'kubejs:guild_merchant') return 'trader';
  if (p === 'mca:outlaw' || p === 'mca:pillager') return 'outlaw';
  if (p === 'mca:cultist') return '';
  return 'folk';
}
function wfgrChoose(list, key) {
  var i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && WFGR_PICK[key] === i) i = (i + 1) % list.length;     // never the same line twice running
  WFGR_PICK[key] = i;
  return list[i];
}
function wfgrFill(line, player) {
  return line.split('%P').join(String(player.username)).split('%R').join(WFGR_LETTERS[wfgrRankIdx(player)]);
}
function wfgrName(v) { try { return String(v.getName().getString()); } catch (e) { return 'Villager'; } }
function wfgrSay(v, player, line) {
  player.tell(Text.of(wfgrName(v) + ': ').append(Text.white(wfgrFill(line, player))));
  try { v.getLookControl().setLookAt(player, 30.0, 30.0); } catch (e) { }
}
function wfgrNear(player, radius) {
  var out = [];
  if (!$WfgrMCA) return out;
  var l = player.level.getEntitiesOfClass($WfgrMCA, player.boundingBox.inflate(radius));
  for (var i = 0; i < l.size(); i++) {
    var v = l.get(i);
    try { if (!v.isAlive() || v.isSleeping()) continue; if (wfgrFoe(v)) { var role = wfgrRole(v); if (!WFGR_BAD[role] && role !== 'knight') continue; } } catch (e) { }
    out.push(v);
  }
  return out;
}
// speaks one line if anybody suitable is near; force skips the waiting times (test command)
function wfgrSpeak(player, force, outlawsOnly) {
  var now = wfGameTime(player.level), pk = wfUuid(player), near = wfgrNear(player, WFGR_OUT_RADIUS), bucket = wfgrBucket(player);
  var best = null, bestRole = '', bestD = 1e9, bestFoe = null;
  for (var i = 0; i < near.length; i++) {
    var role = wfgrRole(near[i]);
    if (!role || !WFGR_LINES[role][bucket]) continue;
    var foe = role === 'yield' ? null : wfgrFoe(near[i]), loud = WFGR_BAD[role] || (role === 'knight' && foe);     // heard from further off
    if (outlawsOnly && !loud) continue;
    if (!loud && Math.max(Math.abs(near[i].getX() - player.getX()), Math.abs(near[i].getZ() - player.getZ())) > WFGR_RADIUS + 0.5) continue;
    if (!force && WFGR_SPOKE[pk + wfUuid(near[i])] > now) continue;
    var d = near[i].distanceToSqr(player);
    if (role === 'registrar' || role === 'quartermaster') d -= 9;             // staff speak up first
    if (d < bestD) { bestD = d; best = near[i]; bestRole = role; bestFoe = foe; }
  }
  if (!best) return false;
  var list = WFGR_LINES[bestRole][bucket];
  if (bestRole === 'trader') { try { if (typeof wffIsMerchant === 'function' && wffIsMerchant(player) && Math.random() < 0.6) { var wfgrMl = Math.random() < 0.6 ? wfgrMerchantLines(player) : null; list = wfgrMl || WFGR_SEAT; } } catch (e) { } }
  // in a fight: battle cries; outlaws and witches still remark on who it is they are fighting now and then
  var cries = bestFoe ? wfgrFightLines(bestRole) : null;
  if (cries && (bestRole === 'knight' || Math.random() < (bucket >= 3 ? 0.4 : 0.65))) { list = cries; bestRole += '!'; }
  WFGR_LAST[pk] = now;
  WFGR_SPOKE[pk + wfUuid(best)] = now + WFGR_VILLAGER_GAP;
  wfgrSay(best, player, wfgrChoose(list, pk + bestRole));
  return true;
}
function wfgrCheer(player) {
  var near = wfgrNear(player, 20), n = 0;
  for (var i = 0; i < near.length && n < 3; i++) {
    var role = wfgrRole(near[i]);
    if (!role || role === 'child' || WFGR_BAD[role]) continue;
    wfgrSay(near[i], player, WFGR_CHEER[(n + Math.floor(player.tickCount / 20)) % WFGR_CHEER.length]);
    try { player.server.runCommandSilent('execute in ' + player.level.dimension + ' run particle minecraft:happy_villager ' + near[i].x.toFixed(1) + ' ' + (near[i].y + 1.8).toFixed(1) + ' ' + near[i].z.toFixed(1) + ' 0.4 0.3 0.4 0 8'); } catch (e) { }
    n++;
  }
  return n;
}

PlayerEvents.tick(function (event) {
  var player = event.player;
  if (!$WfgrMCA || player.level.isClientSide() || player.tickCount % WFGR_EVERY !== 11) return;
  try {
    if (player.isSpectator()) return;
    var pd = player.persistentData, member = wfgrIsMember(player), r = wfgrRankIdx(player);
    if (member) {
      if (!pd.contains('wf_react_rank')) pd.putInt('wf_react_rank', r);
      else if (pd.getInt('wf_react_rank') !== r) {
        var up = r > pd.getInt('wf_react_rank');
        pd.putInt('wf_react_rank', r);
        if (up && wfgrCheer(player) > 0) { WFGR_LAST[wfUuid(player)] = wfGameTime(player.level); return; }
      }
    }
    var last = WFGR_LAST[wfUuid(player)], now = wfGameTime(player.level);
    var outOnly = false;
    if (last !== undefined && now >= last && now - last < WFGR_PLAYER_GAP) {
      if (now - last < WFGR_OUT_GAP) return;
      outOnly = true;                                            // townsfolk still wait; outlaws may speak again
    }
    if (Math.random() < WFGR_CHANCE) wfgrSpeak(player, false, outOnly);
  } catch (err) { if (!WFGR_PICK.warned) { WFGR_PICK.warned = true; console.warn('[wf_guild_reactions] ' + err); } }
});

// forget the timers with the world (nothing of a closed world may be kept)
ServerEvents.unloaded(function (event) { WFGR_LAST = {}; WFGR_SPOKE = {}; WFGR_PICK = {}; });

// called by wf_guild.js just before the Quartermaster's trade screen opens; the game clears it when the screen closes
function wfgrPrices(villager, player) {
  var pct = wfgrIsMember(player) ? WFGR_DISCOUNT[wfgrRankIdx(player)] : 0, offers = villager.getOffers();
  for (var i = 0; i < offers.size(); i++) {
    var o = offers.get(i), n = Number(o.getBaseCostA().getCount());
    o.setSpecialPriceDiff(pct > 0 && n > 1 ? -Math.max(1, Math.floor(n * pct / 100)) : 0);
  }
}

ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  function run(fn) {
    return function (ctx) {
      var p = ctx.source.getPlayer();
      if (!p) return 0;
      try { fn(p, ctx); } catch (err) { p.tell(Text.red('' + err)); console.warn('[wf_guild_reactions] test: ' + err); }
      return 1;
    };
  }
  event.register(Commands.literal('wfguildtest').requires(function (s) { return s.hasPermission(2); })
    .then(Commands.literal('points').then(Commands.argument('n', $WfgrIAT.integer(0, 100000)).executes(run(function (p, ctx) {
      p.persistentData.putInt('wf_guild_points', $WfgrIAT.getInteger(ctx, 'n'));
      if (typeof wfrStages === 'function') wfrStages(p);
      if (typeof wfrStanding === 'function') wfrStanding(p);
    }))))
    .then(Commands.literal('member').then(Commands.argument('on', $WfgrIAT.integer(0, 1)).executes(run(function (p, ctx) {
      p.persistentData.putBoolean('wf_guild_member', $WfgrIAT.getInteger(ctx, 'on') === 1);
      p.tell(Text.gray('member: ' + wfgrIsMember(p)));
    }))))
    .then(Commands.literal('say').executes(run(function (p) {
      if (!wfgrSpeak(p, true, false)) p.tell(Text.gray('nobody within ' + WFGR_RADIUS + ' blocks has a line for you'));
    })))
    .then(Commands.literal('promote').executes(run(function (p) { p.tell(Text.gray(wfgrCheer(p) + ' cheered')); })))
    .then(Commands.literal('show').executes(run(function (p) {
      p.tell(Text.gray('member ' + wfgrIsMember(p) + ', rank ' + WFGR_LETTERS[wfgrRankIdx(p)] + ', points ' + p.persistentData.getInt('wf_guild_points')
        + ', contracts ' + p.persistentData.getInt('wf_guild_contracts') + ', merchant ' + (typeof wffIsMerchant === 'function' && wffIsMerchant(p))
        + ', villagers near ' + wfgrNear(p, WFGR_RADIUS).length));
    }))));
});

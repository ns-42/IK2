// WF6: every player gets the FTB Quests book the first time they join a world.
// A game stage remembers it, so dying or relogging never hands out another one.
var WFSQ_STAGE = 'wf_got_quest_book';

PlayerEvents.loggedIn(function (event) {
  var player = event.player;
  try {
    if (player.stages.has(WFSQ_STAGE)) return;
    player.stages.add(WFSQ_STAGE);
    player.give('ftbquests:book');
  } catch (e) {
    console.warn('[wf_starter_quest_book] ' + e);
  }
});

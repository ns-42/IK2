// Industrial Knights II, 2026-12-26 (user: "put like a regular bone into the bulk freezer and get a frozen bone"): a fan blowing
// through powder snow, or a Freezing Catalyst Sail, turns bones into Iron's Spells' frozen bones. Strays still drop them.
// Create: Dragons Plus also runs the freezing recipes of DnDesires, so one recipe covers both mods and JEI shows it once.
ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('irons_spellbooks')) return;
  var type = Platform.isLoaded('dndesires') ? 'dndesires:freezing' : 'create_dragons_plus:freezing';
  event.custom({ type: type, ingredients: [{ item: 'minecraft:bone' }], results: [{ id: 'irons_spellbooks:frozen_bone' }] })
    .id('warfactions:freezing/frozen_bone');
});

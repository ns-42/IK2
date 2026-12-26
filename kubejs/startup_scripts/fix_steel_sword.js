// Patches alloyed:steel_sword's missing combat stats.
// This appears to be a genuine bug in the Alloyed mod itself - the sword has
// no attack_damage/attack_speed attribute modifiers set at all (confirmed:
// its own data has the correct #minecraft:swords tag, and there's no
// separate datapack override causing a conflict - so the item's Java
// registration is very likely just missing these on the sword specifically,
// since its other tools (pickaxe etc.) work fine).
//
// Item modification is a STARTUP event, unlike the server_scripts we've
// used for everything else in this pack.
// PLACE THIS FILE IN: kubejs/startup_scripts/fix_steel_sword.js
//
// Values chosen: positioned steel between iron (+5 damage) and diamond
// (+6 damage) in vanilla terms - I don't have confirmation of Alloyed's
// intended balance tier for steel, so this is my best assumption. Attack
// speed matches every vanilla sword (-2.4, giving the standard 1.6
// attacks/second sword feel). Adjust the two numbers below if you know
// Alloyed's actual intended values.
//
// This should fix the blank tooltip/missing stats for certain. Whether it
// also fixes Better Combat's animation recognition depends on whether
// Better Combat detects swords via the #minecraft:swords tag (already
// correctly present) or via checking for a valid attack attribute - if the
// latter, this fix likely resolves both issues from the same root cause;
// if Better Combat checks the item's underlying Java class instead, this
// won't touch that (KubeJS can't change what class an already-registered
// item extends).

ItemEvents.modification(event => {
  event.modify('alloyed:steel_sword', item => {
    item.attackDamage = 6.0
    item.attackSpeed = -2.4
  })
})

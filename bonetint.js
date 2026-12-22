'use strict';
// Bone is one colour, whoever's it was and however far off: every bone model is drawn in this, teeth and horns too, and is not dimmed for having many lines.
(() => {
    const BONE = BUILD.BONE = [1, .9, .6], OLD = /^(storm(Bit\d|Thigh|Shin|Foot|Tail|Sting|Chest|Head|Hand[LR]|Thumb[LR])|(run|fallen)(Horse|Stag|Cat|Ox|Mammoth|Rex|Whale)|bone(Long|Bronto|Waker|Rex|Raptor|Ox|Mammoth|Matriarch(Head)?|Worm|Dragon|Wall|Gateway|Keep|Galleon)|greatSkull|hornSkull|tuskHead|skullGate|archRib|tusk|ribs[0-2]|loneSkull[01]|longBone[0-2]|leviathan|skullCairn|ossuary|(spine|rib|femur)Tower|giantSkull|giantJaw|sunkSkull\d|greatRibs\d|ribRow\d|greatTusk\d|spineRow\d|graspHand\d|wyrm(Skull|Jaw|Bone|Rib\d|WingL|WingR|Hips|Arms)|risen(Vert|Chest|Hips|Upper|Fore|HandL|HandR)|band[A-Z][a-z]+|conga(Lead)?|legion(ary|Flag|Head)|hold(Gate|Arch|Wall|Tower|Keep|Head|Torch)\d?|necro(?!Cab|Street|Crag)[A-Z][a-zA-Z]*\d?)$/;
    for (const [k, M] of Object.entries(MODELS)) if (OLD.test(k) && k !== 'bandStage') { M.tint = BONE; for (let i = 2; i < M.e.length; i += 3) if (M.e[i] === 1) M.e[i] = 0; }
})();

/* Fantasy RPG — ตรรกะเกม (Phase 1–2)
 * แหล่งอ้างอิง: fantasy_rpg_game_design.xlsx — ชื่อชีต/พารามิเตอร์ระบุไว้ในคอมเมนต์แต่ละส่วน
 * Phase 1 (โลก/เวลา): เนื้อเรื่องขนาน, เมืองจริง, กระเป๋า/ของดรอป, Safe camp คราฟจริง, เวลาโลก, เซฟ 3 ช่อง
 * Phase 2 (ต่อสู้/สกิล): Common 5 + Unique 1 + ท่าเผ่า 2, MP, ธาตุ, หน้าต่างสถานะ
 * ยังไม่ทำ: Extra/Ultimate, Master/ธาตุที่ 2–3, group battle, กาชา, เควสจริง, Prestige, Secret dungeon, anti-tamper เต็มรูป */
'use strict';

/* ============ 1) ข้อมูลจากสเปก ============ */
const CFG = { // ชีต Params
  baseHp: 100, baseAtk: 20, baseDef: 10, baseSpd: 10, gHp: 0.12, gAtk: 0.10, gDef: 0.10, gSpd: 0.03,
  critRate: 0.05, critMult: 1.5, defFactor: 0.5, minDmg: 1, hitBase: 80, hitMin: 0.3, hitMax: 0.95, heroHit: 10, heroEva: 5, monHit: 10, monEva: 0,
  perStr: 0.01, perVitHp: 0.01, perVitDef: 0.008, perAgiSpd: 0.005, perAgiEva: 0.5, perDexHit: 1, perDexCrit: 0.001, perLukCrit: 0.002, perInt: 0.01, magicBase: 0.5,
  mpBase: 100, gMp: 0.1, mpPerPower: 6, mpMin: 6, mpScale: 0.5, softStart: 0.5, softFullLv: 20, humanElem: 1.25, roleMatch: 0.10, roleMismatch: 0.15, noRole: 0.03,
  statStart: 34, statPerLevel: 6, expBase: 50, expPow: 1.5, earlyExp: 0.5, earlyUntil: 10, humanExp: 0.10,
  escBase: 0.5, escSpd: 0.01, escMin: 0.1, escMax: 0.9, regenHpMin: 5, regenMpMin: 4, encounterBase: 0.15, junkChance: 0.8, potionDrop: 0.12, killGold: 6,
  potionPrice: 20, potionHeal: 30, armorDef: 8, weaponValue: 12, innPrice: 10000, campPrice: 7000, hammerPrice: 500,   // ราคา Inn/Camp: ชีต Params inn_price / camp_service_price
  capSlots: 100, capLT: 150, wPotion: 0.5, wJunk: 0.3, wKit: 1, wHammer: 2,                                           // ชีต Storage / ItemWeights
  campChannelMs: 10000, campCdMs: 300000, ambush: 0.10, campPotions: 3, campHeal: 1.15, campRegen: 0.05, campRegenMs: 120000, // ชีต SafeCamp
  npcMs: 8000, advPerDay: 0.3, advCap: 0.8, mkCap: 0.15, mkNpcStep: 0.04, mkPlayerStep: 0.02, mkDecay: 0.10 // ชีต Params adv_* / market_*
};
const JUNK = [25, 50, 70, 100, 200, 80, 140, 250]; // ชีต Items I501–I508
// ชีต Races: [HP×, ATK×, DEF×, SPD×, Mana×, ธาตุร่างกาย, ท่าเผ่า 2 ท่า (ชีต IntrinsicSkills)]
const RACES = {
  Human: [1, 1, 1, 1, 1, ['Neutral'], ['Adaptive Strike', 'Focus Mind']], Elf: [0.95, 1, 0.95, 1.1, 1.3, ['Water', 'Light'], ['Swift Shot', 'Moonbeam']],
  Dwarf: [1.1, 1, 1, 0.9, 1.3, ['Earth', 'Fire'], ['Hammer Blow', 'Rune Spark']], Orc: [1.1, 1.15, 0.9, 0.85, 1.3, ['Earth', 'Fire'], ['Cleave', 'Warcry']],
  Avian: [0.9, 1.05, 0.9, 1.15, 1.3, ['Thunder', 'Light'], ['Talon Dive', 'Gale Cry']], Aquatic: [1.15, 0.95, 1, 0.9, 1.3, ['Water'], ['Tide Strike', 'Bubble Burst']]
};
const ROLES = { Warrior: [4, 1, 3, 0, 2, 0], Mage: [0, 1, 1, 5, 2, 1], Tank: [2, 0, 5, 0, 1, 0], Rogue: [2, 4, 1, 0, 3, 1], Healer: [0, 1, 2, 4, 2, 1], Archer: [1, 2, 1, 0, 5, 1] };
// ชีต SkillCatalog (Common — ธาตุที่ต้องเรียน/Role/Power ตามชีต · สกิลเฉพาะ Role แรงกว่า +20%) รูปแบบ id|ชื่อ|ธาตุ|ประเภท P/M/H(ฟื้น)/B(เสริม)|Role|Power|ใช้ MP(1/0)
const COMMON = {}; ('C001|Strike|Neutral|P|Any|1|0;C002|Power Strike|Neutral|P|Any|1.5|1;C003|Guard Break|Neutral|P|Any|1.2|1;C004|Heavy Blow|Neutral|P|Tank|1.92|1;C005|Quick Slash|Neutral|P|Any|1.1|1;C006|Aimed Shot|Neutral|P|Archer|1.8|1;C007|Piercing Arrow|Neutral|P|Archer|1.56|1;C008|Backstab|Neutral|P|Rogue|2.04|1;' +
 'C009|First Aid|Neutral|H|Any|0|1;C010|Focus|Neutral|B|Any|0|1;C011|Brace|Neutral|B|Any|0|1;C012|Mana Spark|Neutral|M|Any|1.2|1;' +
 'C013|Fire Bolt|Fire|M|Any|1.4|1;C014|Flame Slash|Fire|P|Warrior|1.8|1;C015|Fireball|Fire|M|Mage|1.32|1;C016|Ember Shot|Fire|P|Any|1.4|1;C017|Burning Strike|Fire|P|Warrior|1.8|1;' +
 'C018|Water Jet|Water|M|Any|1.4|1;C019|Frost Shard|Water|M|Any|1.4|1;C020|Tidal Slash|Water|P|Warrior|1.8|1;C021|Aqua Heal|Water|H|Healer|0|1;C022|Rain Arrow|Water|P|Any|1.4|1;' +
 'C023|Rock Throw|Earth|M|Any|1.4|1;C024|Stone Fist|Earth|P|Tank|1.8|1;C025|Quake|Earth|M|Mage|1.32|1;C026|Earth Spike|Earth|P|Tank|1.8|1;C027|Bark Skin|Earth|B|Any|0|1;' +
 'C028|Spark|Thunder|M|Any|1.4|1;C029|Thunder Strike|Thunder|P|Any|1.5|1;C030|Lightning Arrow|Thunder|P|Archer|1.8|1;C031|Chain Lightning|Thunder|M|Mage|1.32|1;C032|Static Edge|Thunder|P|Rogue|1.68|1;' +
 'C033|Holy Light|Light|M|Healer|1.68|1;C034|Smite|Light|P|Warrior|1.8|1;C035|Radiant Arrow|Light|P|Archer|1.68|1;C036|Blessing|Light|B|Any|0|1;' +
 'C037|Shadow Bolt|Dark|M|Any|1.4|1;C038|Dark Slash|Dark|P|Rogue|1.8|1;C039|Drain Touch|Dark|M|Mage|1.44|1;C040|Curse|Dark|B|Any|0|1').split(';').forEach((r) => { const p = r.split('|'); COMMON[p[0]] = { id: p[0], n: p[1], el: p[2], t: p[3], role: p[4], pw: +p[5], mp: +p[6] }; });
// ผลของสกิลเสริม/ฟื้น (ตัวอย่างง่าย): B = DEF/ATK ของเราเพิ่ม หรือ ATK ศัตรูลด 3 เทิร์น · H = ฟื้น HP
Object.assign(COMMON.C009, { heal: 0.2 }); Object.assign(COMMON.C021, { heal: 0.3 }); Object.assign(COMMON.C010, { fx: { atk: [1.25, 3] } }); Object.assign(COMMON.C011, { fx: { def: [1.3, 3] } });
Object.assign(COMMON.C027, { fx: { def: [1.3, 3] } }); Object.assign(COMMON.C036, { fx: { atk: [1.15, 3], def: [1.15, 3] } }); Object.assign(COMMON.C040, { fx: { foeAtk: [0.85, 3] } });
// ชีต UniqueSkills: แต่ละตัวมีข้อแลก (fx: hpCost/recoil=สัดส่วน maxHP · def/atk=[ตัวคูณ,เทิร์น] · noheal/noatk/evade/mpPen=จำนวนเทิร์น · crit/extra/low/chance)
const UNIQUE = {
  U001: { n: 'Unyielding Resolve', role: 'Any', t: 'B', pw: 0, fx: { def: [1.6, 3], noheal: 3 } }, U002: { n: 'Last Stand', role: 'Warrior', t: 'P', pw: 3.0, fx: { low: 1, oneHp: 1 } }, U003: { n: 'Blood Pact', role: 'Any', t: 'P', pw: 3.5, fx: { hpCost: 0.3 } },
  U004: { n: 'Glass Cannon', role: 'Mage', t: 'M', pw: 4.0, fx: { selfDef: [0.5, 3] } }, U005: { n: 'Shield Wall', role: 'Tank', t: 'B', pw: 0, fx: { def: [1.8, 2], noatk: 2 } }, U006: { n: 'Shadow Rush', role: 'Rogue', t: 'P', pw: 3.2, fx: { extra: 1 } },
  U007: { n: 'Mercy of Dawn', role: 'Healer', t: 'H', pw: 0, heal: 0.6, fx: { hpCost: 0.2 } }, U008: { n: "Hunter's Focus", role: 'Archer', t: 'P', pw: 2.8, fx: { crit: 1, selfDef: [0.8, 3] } }, U009: { n: 'Double or Nothing', role: 'Any', t: 'P', pw: 5.0, fx: { chance: 0.6, failMp: 1 } },
  U010: { n: 'Second Wind', role: 'Any', t: 'B', pw: 0, fx: { extra: 1, mpPen: 2 } }, U011: { n: 'Mirror Veil', role: 'Any', t: 'B', pw: 0, fx: { evade: 2, atk: [0.7, 2] } }, U012: { n: 'Reckless Charge', role: 'Any', t: 'P', pw: 3.8, fx: { recoil: 0.15 } }
};
Object.keys(UNIQUE).forEach((i) => { UNIQUE[i].id = i; UNIQUE[i].mp = 1; });
const START_SKILLS = ['C001', 'C002', 'C003', 'C005', 'C012', 'U003']; // ค่าเริ่มต้นก่อนผู้เล่นเลือกเอง
// ชีต IntrinsicSkills: ท่าเผ่า 6 แบบ/เผ่า (Signature, Racial Art, Guard, Hindrance, Recovery, Heritage)
const RARTS = { Human: ['Adaptive Strike', 'Focus Mind', 'Resolve', 'Study Weakness', 'Second Wind', 'Indomitable Will'], Elf: ['Swift Shot', 'Moonbeam', 'Forest Veil', 'Lull', "Nature's Grace", 'Starfall Volley'],
  Dwarf: ['Hammer Blow', 'Rune Spark', 'Mountain Guard', 'Shatter Armor', 'Forge Mend', 'Deep Delve Fury'], Orc: ['Cleave', 'Warcry', 'Thick Hide', 'Skull Bash', 'Bloodlust', "Warchief's Fury"],
  Avian: ['Talon Dive', 'Gale Cry', 'Feather Shield', 'Wind Slice', 'Updraft', 'Storm Wing'], Aquatic: ['Tide Strike', 'Bubble Burst', 'Slick Scales', 'Undertow', 'Healing Brine', 'Maelstrom'] };
function arts(race) { const b = RACES[race][5], e1 = b[0], e2 = b[b.length - 1], n = RARTS[race];
  return [{ n: n[0], t: 'P', pw: 1.3, el: 'Neutral', mp: 1 }, { n: n[1], t: 'M', pw: 1.5, el: e1, mp: 1 }, { n: n[2], t: 'B', pw: 0, mp: 1, fx: { def: [1.3, 3] } }, { n: n[3], t: 'P', pw: 0.8, el: 'Neutral', mp: 1, fx: { foeAtk: [0.8, 3] } }, { n: n[4], t: 'H', pw: 0, heal: 0.2, mp: 1 }, { n: n[5], t: 'M', pw: 1.8, el: e2, mp: 1 }]; }
const LEADERS = { L009: "Pathfinder's Fire (ATK +18% SPD +8% ทั้งทีม)", L010: "Pathfinder's Tide (HP +18% DEF +8%)", L011: "Pathfinder's Stone (DEF +18% HP +8%)", L012: "Pathfinder's Storm (SPD +18% ATK +8%)" }; // ใช้ใน group battle (ยังไม่ทำ)
// ปรมาจารย์ธาตุ (ชีต ElementMasters/ClueGuide): อยู่มุมแผนที่ ต้องหาเอง ทดสอบ = เรียงลำดับ (ไม่พึ่งธาตุ) ทำซ้ำได้ ผ่านแล้วเรียนได้ 1 ครั้งต่อเกม
const MASTERS = [{ el: 'Fire', n: 'Master Ignarius', x: 68, y: 4 }, { el: 'Water', n: 'Master Aquilla', x: 70, y: 4 }, { el: 'Earth', n: 'Master Terrus', x: 72, y: 4 }, { el: 'Thunder', n: 'Master Voltar', x: 74, y: 4 }, { el: 'Light', n: 'Master Lumina', x: 76, y: 4 }, { el: 'Dark', n: 'Master Umbral', x: 78, y: 4 }];
const TEST = { Fire: ['ถ่านอุ่น', 'ถ่านร้อน', 'ถ่านแดงก่ำ', 'ถ่านขาวร้อน'], Water: ['เสียงหยด', 'เสียงลำธาร', 'เสียงน้ำตก', 'เสียงคลื่นยักษ์'], Earth: ['กรวด', 'หิน', 'ก้อนหินใหญ่', 'ภูเขา'], Thunder: ['ประกายเล็ก', 'เสียงครืน', 'ฟ้าแลบ', 'ฟ้าผ่า'], Light: ['แสงเทียน', 'แสงตะเกียง', 'แสงอาทิตย์', 'แสงจ้า'], Dark: ['เงาจาง', 'เงาครึ้ม', 'ความมืด', 'ความมืดสนิท'] };
const MONS = [['Slime', 1, 69, 16, 8, 9, 'Water'], ['Goblin', 3, 67, 23, 9, 11, 'Earth'], ['Fire Wisp', 6, 108, 39, 14, 14, 'Fire'], ['Dire Wolf', 8, 311, 57, 18, 14, 'Earth']]; // ชีต Monsters
const TILES = { '.': [1, 0.3], ',': [1, 1], 'T': [1, 1.1], '~': [1, 0.6], '^': [1, 1.3], '#': [0, 0], '⌂': [1, 0], 'M': [0, 0], '≈': [0, 0] }; // ชีต MapTiles (M = ปรมาจารย์ เดินผ่านไม่ได้) [เดินได้, encounter ×]
const ROLE_TYPE = { Warrior: 'Sword', Mage: 'Staff', Tank: 'Mace', Rogue: 'Dagger', Healer: 'Rod', Archer: 'Bow' }; // ชีต Roles/RoleSystem
// ชีต Equipment (+ Storage ส่วน C = น้ำหนัก LT ตามช่อง): slot, type, val(ค่าหลัก), def, bonus(+Status), magic(อาวุธเวทเพิ่ม MATK), w(LT), price (ราคา mockup)
const EQ = {
  'Wooden Sword': { slot: 'weapon', type: 'Sword', val: 12, w: 5 }, 'Apprentice Staff': { slot: 'weapon', type: 'Staff', val: 12, magic: 1, w: 5 }, 'Iron Club': { slot: 'weapon', type: 'Mace', val: 12, w: 5 },
  'Rusty Dagger': { slot: 'weapon', type: 'Dagger', val: 12, w: 5 }, 'Wooden Rod': { slot: 'weapon', type: 'Rod', val: 12, magic: 1, w: 5 }, "Hunter's Bow": { slot: 'weapon', type: 'Bow', val: 12, w: 5 },
  'Iron Sword': { slot: 'weapon', type: 'Sword', val: 24, w: 5, price: 600 }, 'Crystal Staff': { slot: 'weapon', type: 'Staff', val: 24, magic: 1, w: 5, price: 600 }, 'Spiked Mace': { slot: 'weapon', type: 'Mace', val: 24, w: 5, price: 600 },
  'Steel Dagger': { slot: 'weapon', type: 'Dagger', val: 24, w: 5, price: 600 }, 'Blessed Rod': { slot: 'weapon', type: 'Rod', val: 24, magic: 1, w: 5, price: 600 }, 'Recurve Bow': { slot: 'weapon', type: 'Bow', val: 24, w: 5, price: 600 },
  'Leather Armor': { slot: 'armor', def: 8, w: 8 }, 'Chain Mail': { slot: 'armor', def: 16, w: 8, price: 900 }, 'Leather Cap': { slot: 'helmet', def: 3, w: 3, price: 300 }, 'Iron Helm': { slot: 'helmet', def: 6, w: 3, price: 600 },
  'Leather Boots': { slot: 'boots', def: 3, w: 3, price: 300 }, 'Iron Greaves': { slot: 'boots', def: 6, w: 3, price: 600 },
  'Lucky Ring': { slot: 'acc', bonus: { LUK: 5 }, w: 0.5, price: 500 }, 'Power Ring': { slot: 'acc', bonus: { STR: 4 }, w: 0.5, price: 500 }, 'Sage Pendant': { slot: 'acc', bonus: { INT: 4 }, w: 0.5, price: 500 }, 'Swift Charm': { slot: 'acc', bonus: { AGI: 4 }, w: 0.5, price: 500 }
};
const STARTER = { Warrior: 'Wooden Sword', Mage: 'Apprentice Staff', Tank: 'Iron Club', Rogue: 'Rusty Dagger', Healer: 'Wooden Rod', Archer: "Hunter's Bow", None: 'Wooden Sword' };
const mkItem = (n) => ({ n, plus: 0, dur: 100, el: null, gem: null }); // อุปกรณ์แต่ละชิ้น: ตีบวก (plus) · ความทน (dur) · ธาตุอาวุธ · อัญมณี
const GEMS = { Ruby: 'ATK +8% (อาวุธกายภาพ)', Sapphire: 'MATK +8% (อาวุธเวท)', Emerald: 'DEF +8% (เกราะ/หมวก/รองเท้า)', Topaz: 'HP สูงสุด +8%' };
const SLOT_NAME = { weapon: 'อาวุธ', armor: 'เกราะ', helmet: 'หมวก', boots: 'รองเท้า', acc1: 'เครื่องประดับ 1', acc2: 'เครื่องประดับ 2' };
// เควส (ชีต Quests/StoryRaid — ข้อความ mockup): main ต้องไล่ตามลำดับ ไม่ผูกเลเวล · diary = บันทึกเล่า lore (มีคำใบ้ให้ตีความ ไม่ระบุว่าเป็นคำใบ้)
const QUESTS = {
  MQ1: { type: 'main', title: 'ตื่นในหมู่บ้านร้าง', giver: 'Pell (ผู้เฒ่า)', obj: [{ k: 'kill', t: 'Slime', n: 3, txt: 'ปราบ Slime' }], reward: { gold: 100, exp: 30 },
    diary: ['คุณลืมตาขึ้นกลางหมู่บ้านที่ไร้ผู้คน ควันจากเตาไฟยังลอยอยู่ ราวกับเจ้าของเพิ่งจากไปเมื่อครู่', 'บนพื้นมีรอยเท้าสัตว์ตัวใหญ่ มุ่งหน้าไปทางป่า ข้างรอยมีเศษเมือกใสที่ยังเย็นอยู่', 'ผู้เฒ่า Pell บอกว่า "ไฟกับน้ำไม่ได้เกลียดกัน แค่ต้องเรียนรู้ว่าใครควรนำใคร"'] },
  MQ2: { type: 'main', title: 'ซุ่มโจมตีรังก็อบลิน', giver: 'Sera (Guild Master)', obj: [{ k: 'kill', t: 'Goblin', n: 5, txt: 'ปราบ Goblin' }], reward: { gold: 200, exp: 80 },
    diary: ['ข่าวลือว่าก็อบลินสร้างรังริมลำธาร ชาวบ้านที่รอดมาเล่าว่าหัวหน้าของพวกมันไม่ได้อยากสู้', 'รอยเท้าของมันทิ้งผงสีดำไว้ตลอดทาง คล้ายถ่านที่ถูกเผาด้วยไฟที่ไม่เคยดับ', 'ในรังมีหนังสือเก่าหน้าหนึ่ง เขียนว่า "ฟังเสียงของธาตุ ก่อนที่มันจะเลือกคนฟัง"'] },
  MQ3: { type: 'main', title: 'เสียงกระซิบในป่า', giver: 'Pell (ผู้เฒ่า)', obj: [{ k: 'kill', t: 'Fire Wisp', n: 3, txt: 'ปราบ Fire Wisp' }], reward: { gold: 300, exp: 150 },
    diary: ['ลมในป่าพูดซ้ำคำเดิมเสมอ: "ตั้งใจฟัง" ต้นไม้รอบนี้มีรอยแผลเป็นรูปคน', 'แสงสีส้มลอยเป็นวงตอนกลางคืน มันไม่ได้ไล่ตามคน แต่มันนำทาง', 'ที่ปลายทางมีเตาหินเก่า ใครเคยก่อไฟในที่นั่นหนึ่งครั้งจะไม่ลืมกลิ่นนั้นอีก'] },
  MQ4: { type: 'main', title: 'ปราสาทคริสตัล', giver: 'Sera (Guild Master)', obj: [{ k: 'kill', t: 'Dire Wolf', n: 2, txt: 'ปราบ Dire Wolf' }], reward: { gold: 500, exp: 300 },
    diary: ['ถ้ำริมทางส่องแสงสีฟ้าอ่อน ผนังมีลายเส้นคล้ายตัวอักษรเก่าที่ไม่มีใครอ่านออก', 'หมาป่าที่นี่ไม่หิว พวกมันเฝ้า มันเฝ้าประตูที่ไม่มีใครเห็น', 'เสียงเคาะหินเป็นจังหวะ สามครั้ง หยุด สามครั้ง — เหมือนคนกำลังรอคำตอบ'] },
  MQ5: { type: 'main', title: 'ข่าวลือจากราชสำนัก', giver: 'Pell (ผู้เฒ่า)', obj: [{ k: 'junk', n: 5, txt: 'นำของขยะมาส่ง 5 ชิ้น (เป็นหลักฐานการเดินทาง)' }], reward: { gold: 800, exp: 500 },
    diary: ['ทูตจากเมืองหลวงมาตามหาผู้ที่ "ฟังเสียงของธาตุ" เขาไม่ได้ถามชื่อ เขาถามว่าคุณเคยหนีอะไรบ้าง', 'ห้องสมุดหลวงเปิดให้ผู้มีหลักฐาน หนังสือบางเล่มไม่ได้อยู่บนชั้น แต่อยู่ในความทรงจำของคนที่อ่านมัน', 'ผู้เฒ่าคนหนึ่งยิ้มเมื่อเห็นคุณ และพูดว่า "ราชวังมีผู้ชำนาญหกท่าน แต่ไม่ใช่ทุกคนจะรับพบคนแปลกหน้า"'] },
  SQ1: { type: 'side', title: 'ข้าวสาลีที่ถูกกิน', giver: 'Tobb (ชาวนา)', obj: [{ k: 'kill', t: 'Slime', n: 5, txt: 'ปราบ Slime' }], reward: { gold: 120, exp: 40 } },
  SQ2: { type: 'side', title: 'ของที่ตกหาย', giver: 'Lila (นักดำน้ำ)', obj: [{ k: 'junk', n: 3, txt: 'หาของขยะมาส่ง 3 ชิ้น' }], reward: { gold: 150, exp: 30 } },
  SQ3: { type: 'side', title: 'ช่วยหมอยา', giver: 'Wren (หมอยา)', obj: [{ k: 'potion', n: 2, txt: 'นำโพชั่นมาส่ง 2 ขวด' }], reward: { gold: 100, exp: 30 } }
};
const MAIN_ORDER = ['MQ1', 'MQ2', 'MQ3', 'MQ4', 'MQ5'];
// NPC ในแผนที่สำรวจ (แสดงข้อความเมื่ออยู่ในระยะ 5 ช่อง) — ข้อความ mockup ฝังคำใบ้โดยไม่ติดป้าย (ชีต ClueGuide/Towns)
const NPCS = [
  { n: 'Kai (นักสอดแนม)', x: 12, y: 12, lines: ['ป่าฝั่งนั้นเงียบผิดปกติ', 'ฉันเห็นแสงสีส้มลอยเป็นวงตอนกลางคืน'] }, { n: 'Tobb (ชาวนา)', x: 8, y: 10, lines: ['ข้าวสาลีหายไปครึ่งหนึ่งตั้งแต่หมาป่ามา', 'ดินรู้จักคนที่ยืนอยู่บนมันนานพอ'] },
  { n: 'Bao (พ่อค้าเร่)', x: 30, y: 14, lines: ['ของแปลกมีราคา ถ้ารู้ว่าใครต้องการ', 'ถนนปลอดภัยกว่าทุ่งหญ้า แต่ไกลกว่า'] }, { n: 'Neve (บรรณารักษ์)', x: 40, y: 8, lines: ['หนังสือบางเล่มอยู่ในความทรงจำ ไม่ได้อยู่บนชั้น', 'ใครเคยเห็นกระจกที่ไม่สะท้อนใบหน้าบ้าง'] },
  { n: 'Sable (ฤๅษี)', x: 52, y: 12, lines: ['คนที่เคยหนีไม่ได้เป็นผู้แพ้ และคนที่ไม่เคยหนีไม่ได้เป็นผู้ชนะ', 'ห้องใต้ดินที่ไม่มีใครเฝ้า เพราะไม่มีใครอยากเฝ้าสิ่งที่ไม่ได้ล็อก'] }, { n: 'Elis (กวี)', x: 66, y: 14, lines: ['เสียงสายฟ้าจำชื่อคนที่เรียกมันได้', 'น้ำที่ไหลเข้าราชวังไม่เคยแห้ง ไม่ว่าฤดูไหน'] }
];
const TOWN_NPCS = [{ n: 'Mira (เจ้าของโรงเตี๊ยม)', lines: ['คนที่ตั้งแคมป์เก่ง ๆ รู้ว่าพื้นหญ้าโล่งปลอดภัยกว่าป่า'] }, { n: 'Gorn (ช่างตีเหล็ก)', lines: ['ค้อนดี ๆ ใช้ได้ครั้งเดียวต่อค่าย ซื้อใหม่ทุกครั้ง'] }, { n: 'Pell (ผู้เฒ่า)', lines: ['ถ้าอยากรู้ว่าโลกนี้เดินยังไง ลองรับเควสจาก Guild ดูสิ'] }];

// ===== กิจวัตร NPC (ชีต AdventurerNPCs) — กิมมิกโลกมีชีวิต: ไม่แย่งทรัพยากร/รางวัล/มอนสเตอร์ของผู้เล่น =====
const hash = (str) => { let h = 2166136261; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; };
function npcPos(n, t = Date.now()) { // กลางวันเดินวนรอบจุดทำงาน (เปลี่ยนตำแหน่งทุก 6 วินาที) · กลางคืนกลับโรงเตี๊ยม (ไม่อยู่บนแผนที่)
  if ((t / 60000) % 240 >= 200) return null; const h = hash(n.n + Math.floor(t / 6000)); return { x: Math.max(1, n.x + (h % 5) - 2), y: Math.max(1, Math.min(25, n.y + ((h >> 3) % 5) - 2)) };
}
// นักผจญภัย NPC 8 คน (mockup): บุคลิกกำหนดระยะเวลาออกสำรวจ · วงจร: พัก 20 → ซื้อของ 10 → สำรวจ (40–90) → ขายของ/รายงาน 10 นาทีจริง
const ADV = [
  { n: 'Kai', race: 'Elf', role: 'Rogue', pers: 'ระวัง', base: 8, off: 0, rumor: ['ป่าฝั่งนั้นเงียบผิดปกติ ไม่ควรเดินหลังเที่ยงคืน', 'ฉันเห็นแสงสีส้มลอยเป็นวงในป่า'] }, { n: 'Brom', race: 'Dwarf', role: 'Tank', pers: 'กล้า', base: 12, off: 17, rumor: ['ล้มหมาป่าตัวใหญ่ได้ แต่แขนยังสั่น', 'ที่ถ้ำคริสตัลมีเสียงเคาะหินเป็นจังหวะ'] },
  { n: 'Sera', race: 'Human', role: 'Mage', pers: 'โลภ', base: 6, off: 31, rumor: ['เศษเมือกใสขายได้ราคาดีวันนี้', 'หนังสือบางเล่มอยู่ในความทรงจำ ไม่ได้อยู่บนชั้น'] }, { n: 'Zeph', race: 'Avian', role: 'Archer', pers: 'ระวัง', base: 10, off: 44, rumor: ['เห็นสายฟ้าผ่าสามครั้งติดกันที่ยอดหอ', 'ลมวันนี้พูดซ้ำคำเดิม'] },
  { n: 'Gruk', race: 'Orc', role: 'Warrior', pers: 'กล้า', base: 14, off: 59, rumor: ['ข้าฆ่า Dire Wolf มาแล้วสามตัว!', 'ผู้เฒ่าที่โรงเตี๊ยมรู้เรื่องเก่าๆ มากกว่าที่พูด'] }, { n: 'Marin', race: 'Aquatic', role: 'Healer', pers: 'ภักดี', base: 7, off: 73, rumor: ['น้ำที่ไหลเข้าราชวังไม่เคยแห้ง', 'ช่วยคนเจ็บที่ป่า ไม่ได้เก็บของเลย'] },
  { n: 'Yuki', race: 'Kitsune', role: 'Mage', pers: 'โลภ', base: 9, off: 88, rumor: ['ได้ยินเสียงสายฟ้าที่ไม่มีเมฆ', 'ใครเคยเห็นกระจกที่ไม่สะท้อนใบหน้าบ้าง'] }, { n: 'Axiom', race: 'Automaton', role: 'Tank', pers: 'ระวัง', base: 11, off: 102, rumor: ['เตาหินเก่าในป่ายังอุ่นอยู่', '...ไม่มีอะไรจะรายงาน'] }];
const EXPL = { 'กล้า': 90, 'ระวัง': 40, 'โลภ': 60, 'ภักดี': 50 }, ADV_TXT = { rest: '🏨 พักในโรงเตี๊ยม', shop: '🛒 ซื้อของที่ร้านค้า', expedition: '⚔ กำลังสำรวจ', sell: '💰 ขายของ/รายงาน' };
function advState(a, t = Date.now()) { const ex = EXPL[a.pers], L = 40 + ex, m = ((t / 60000) + a.off) % L; return m < 20 ? 'rest' : m < 30 ? 'shop' : m < 30 + ex ? 'expedition' : 'sell'; }
const advLv = (a) => Math.max(1, Math.floor(Math.min(a.base + CFG.advPerDay * (Date.now() - G.t0) / 86400000, CFG.advCap * G.lv))); // โตตามวันจริง มีเพดานตามเลเวลผู้เล่น
// ===== ราคาแกว่งแบบกิมมิก (ชีต MarketLite): ราคาฐาน × (1 + cap × p) · p มาจากกิจวัตร NPC + การซื้อขายของผู้เล่น (กลับสู่ 0 ตามเวลา) =====
function mktOwn(it) { const hrs = (Date.now() - (G.market.t[it] || Date.now())) / 3600000; return (G.market.p[it] || 0) * Math.pow(1 - CFG.mkDecay, Math.max(0, hrs)); }
function mktSet(it, v) { G.market.p[it] = Math.max(-1, Math.min(1, v)); G.market.t[it] = Date.now(); }
function mktP(it) { const shopN = ADV.filter((a) => advState(a) === 'shop').length, sellN = ADV.filter((a) => advState(a) === 'sell').length; const npc = it === 'potion' ? CFG.mkNpcStep * shopN : it === 'junk' ? -CFG.mkNpcStep * sellN : 0; return Math.max(-1, Math.min(1, npc + mktOwn(it))); }
const mktMult = (it) => 1 + CFG.mkCap * mktP(it);
const mktPrice = (it, base) => Math.round(base * mktMult(it));
const mktArrow = (it) => (mktP(it) > 0.02 ? ' ▲' : mktP(it) < -0.02 ? ' ▼' : '');

/* ============ 2) สถานะเกม ============ */
const $ = (id) => document.getElementById(id);
let G = null, slotIdx = 0, battle = null, MAP = null;
const KEY = (i) => 'fantasyrpg.slot' + i;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ============ 3) สูตร stat / ดาเมจ (CombatCalc) ============ */
const expNeed = (lv) => Math.round(CFG.expBase * Math.pow(lv, CFG.expPow));
const growth = (g, lv) => 1 + g * (lv - 1);
const itemMul = (it) => (1 + 0.1 * it.plus) * (it.dur > 0 ? 1 : 0.5); // ตีบวก +10% ต่อระดับ · ของพังเหลือครึ่ง
const gemMul = (it, kind) => (it.gem && ((kind === 'atk' && it.gem === 'Ruby') || (kind === 'matk' && it.gem === 'Sapphire') || (kind === 'def' && it.gem === 'Emerald')) ? 1.08 : 1);
function eqSum(h) { let def = 0, hpm = 1; const bn = { STR: 0, AGI: 0, VIT: 0, INT: 0, DEX: 0, LUK: 0 };
  for (const k in h.equip) { const it = h.equip[k]; if (!it) continue; const e = EQ[it.n]; def += (e.def || 0) * itemMul(it) * gemMul(it, 'def'); if (it.gem === 'Topaz') hpm = 1.08; for (const q in (e.bonus || {})) bn[q] += e.bonus[q]; }
  return { def, hpm, bn, luk: bn.LUK }; }
function wBonus(h) { // โบนัสอาวุธ: ตรง Role +10% / ไม่ตรง −15% / Human ไม่มี Role +3% · อาวุธเวทเพิ่ม MATK · ตีบวก/ความทน/อัญมณีมีผล
  const it = h.equip.weapon; if (!it) return { atk: 0, matk: 0 }; const w = EQ[it.n];
  const m = h.role === 'None' ? 1 + CFG.noRole : (w.type === ROLE_TYPE[h.role] ? 1 + CFG.roleMatch : 1 - CFG.roleMismatch), v = w.val * itemMul(it) * m;
  return w.magic ? { atk: 0, matk: v * gemMul(it, 'matk') } : { atk: v * gemMul(it, 'atk'), matk: 0 };
}
function stats(h) {
  const r = RACES[h.race], L = h.lv, e = eqSum(h), wb = wBonus(h), s = {}; for (const k in h.st) s[k] = h.st[k] + e.bn[k];
  const baseAtk = CFG.baseAtk * r[1] * growth(CFG.gAtk, L);
  return {
    hp: Math.round(CFG.baseHp * r[0] * growth(CFG.gHp, L) * (1 + CFG.perVitHp * (s.VIT - 1)) * e.hpm),
    atk: Math.round((baseAtk + wb.atk) * (1 + CFG.perStr * (s.STR - 1))),
    matk: Math.round((baseAtk * CFG.magicBase + wb.matk) * (1 + CFG.perInt * (s.INT - 1))),
    def: Math.round((CFG.baseDef * r[2] * growth(CFG.gDef, L) + e.def) * (1 + CFG.perVitDef * (s.VIT - 1))),
    spd: CFG.baseSpd * r[3] * growth(CFG.gSpd, L) * (1 + CFG.perAgiSpd * (s.AGI - 1)),
    mp: Math.round(CFG.mpBase * growth(CFG.gMp, L) * r[4] * (1 + CFG.perInt * (s.INT - 1))),
    hit: L + CFG.heroHit + CFG.perDexHit * s.DEX, eva: L + CFG.heroEva + CFG.perAgiEva * s.AGI,
    crit: CFG.critRate + CFG.perDexCrit * (s.DEX - 1) + CFG.perLukCrit * (s.LUK - 1)
  };
}
const CYC = ['Fire', 'Earth', 'Thunder', 'Water']; // ชีต Elements
function elemRaw(a, d) { const i = CYC.indexOf(a), j = CYC.indexOf(d); if (i < 0 || j < 0 || i === j) return 1; return (j - i + 4) % 4 === 1 ? 1.5 : ((i - j + 4) % 4 === 1 ? 0.5 : 1); }
const soft = (lv) => CFG.softStart + (1 - CFG.softStart) * Math.min(1, Math.max(0, (lv - 1) / (CFG.softFullLv - 1)));
function elemVsHero(el, h) { if (h.race === 'Human') return CFG.humanElem; const b = RACES[h.race][5], a = b.reduce((t, x) => t + elemRaw(el, x), 0) / b.length; return 1 + (a - 1) * soft(h.lv); }
const hitChance = (hit, eva) => Math.min(CFG.hitMax, Math.max(CFG.hitMin, (CFG.hitBase + hit - eva) / 100));
const dmg = (atk, power, elem, crit, def) => Math.max(CFG.minDmg, Math.round(atk * power * elem * crit - def * CFG.defFactor));
const mpCost = (h, power, free) => (free ? Math.max(CFG.mpMin, Math.round(power * CFG.mpPerPower * (1 + CFG.gMp * (h.lv - 1) * CFG.mpScale))) : 0);

/* ============ 4) เวลาโลก / ฟื้นตามเวลา (TimeSys, Params regen) ============ */
const isNight = (t = Date.now()) => (t / 60000) % 240 >= 200;
function regen(h, ms) { const s = stats(h); h.hp = Math.min(s.hp, h.hp + s.hp * ms / (CFG.regenHpMin * 60000)); h.mp = Math.min(s.mp, h.mp + s.mp * ms / (CFG.regenMpMin * 60000)); }

/* ============ 5) แผนที่ 41×15 (กว้างกว่าเดิม 2 เท่า) สร้างแบบกำหนดผลคงที่ ============ */
function genMap() {
  let sd = 1337; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, W = 81, H = 27;
  const m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : ',')));
  const blob = (c, n, w) => { for (let i = 0; i < n; i++) { const cx = 2 + Math.floor(r() * (W - 4)), cy = 2 + Math.floor(r() * (H - 4)); for (let k = 0; k < w; k++) { const x = cx + Math.floor(r() * 7 - 3), y = cy + Math.floor(r() * 5 - 2); if (m[y] && m[y][x] === ',') m[y][x] = c; } } };
  blob('T', 40, 14); blob('~', 9, 22); blob('^', 9, 14);
  for (let y = 18; y <= 25; y++) for (let x = 58; x <= 78; x++) m[y][x] = (y >= 20 && y <= 24 && x >= 62 && x <= 76) ? '≈' : '~';          // ทะเลมุมตะวันออกเฉียงใต้: น้ำตื้นรอบ น้ำลึกตรงกลาง (เดินไม่ได้)
  for (let x = 1; x < W - 1; x++) m[13][x] = '.'; for (let y = 1; y < H - 1; y++) m[y][40] = '.';           // ถนนไขว้
  for (let y = 11; y <= 15; y++) for (let x = 1; x <= 6; x++) if (m[y][x] !== '.') m[y][x] = ',';           // ลานหน้าประตูเมือง
  MASTERS.forEach((q) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) m[q.y + dy][q.x + dx] = ','; m[q.y][q.x] = 'M'; });  // พื้นที่โล่งรอบปรมาจารย์
  m[13][2] = '⌂'; return m.map((row) => row.join(''));                                                      // ⌂ = ประตูเมือง
}
const VW = 51, VH = 19; // ช่องมองแผนที่ (กล้องตามผู้เล่น)

/* ============ 6) กระเป๋า (Storage / ItemWeights) ============ */
const eqList = (h) => Object.values(h.equip).filter(Boolean).concat(h.eqbag); // อุปกรณ์ทั้งหมดที่พก (สวมอยู่ + ในกระเป๋า)
const bagUse = (h) => ({ slots: h.inv.potion + h.inv.kit + h.inv.hammer + h.junk.length + eqList(h).length,
  lt: h.inv.potion * CFG.wPotion + h.inv.kit * CFG.wKit + h.inv.hammer * CFG.wHammer + h.junk.length * CFG.wJunk + eqList(h).reduce((a, k) => a + EQ[k.n].w, 0) });
const canAdd = (w) => { const u = bagUse(G); return u.slots < CFG.capSlots && u.lt + w <= CFG.capLT + 1e-9; };
const tp = (txt, tip) => `<span class="tp" data-tip="${String(tip).replace(/"/g, '&quot;')}">${txt}</span>`; // กล่องรายละเอียดเมื่อ hover/คลิก
const safe = (f) => (...a) => { try { return f(...a); } catch (e) { console.error(e); if (G) log('ข้อผิดพลาด: ' + e.message); } };           // ถ้ามีบั๊ก ข้อความจะขึ้นในช่อง log

/* ============ 7) เซฟ / โหลด (SaveSchema) ============ */
function newHero(name, race, role) {
  const st = { STR: 1, AGI: 1, VIT: 1, INT: 1, DEX: 1, LUK: 1 }, w = role === 'None' ? [2, 1, 2, 1, 1, 0] : ROLES[role];
  const h = { v: 3, name, race, role, lv: 1, exp: 0, st, hp: 0, mp: 0, gold: 0, inv: { potion: 3, kit: 0, hammer: 0 }, junk: [], wh: { potion: 0, junk: [], kit: 0 },
    equip: { weapon: mkItem(STARTER[role]), armor: mkItem('Leather Armor'), helmet: null, boots: null, acc1: null, acc2: null }, eqbag: [], where: 'map', x: 3, y: 13, steps: 0,
    camp: null, kitGiven: 0, lesson: 0, campCd: 0, regenBuff: null, quests: {}, skills: START_SKILLS.slice(), racial: [0, 1], leader: 'L009', elems: [], masters: {}, t0: Date.now(), market: { p: {}, t: {} } };
  allocate(h, CFG.statStart, w); const s = stats(h); h.hp = s.hp; h.mp = s.mp; return h;
}
function allocate(h, pts, w) { const k = Object.keys(h.st), tot = w.reduce((a, b) => a + b, 0) || 1; let left = pts; k.forEach((key, i) => { const n = Math.floor(pts * w[i] / tot); h.st[key] += n; left -= n; }); for (let i = 0; left > 0; i = (i + 1) % k.length) if (w[i] > 0) { h.st[k[i]]++; left--; } }
function gainExp(n) { G.exp += n; while (G.exp >= expNeed(G.lv)) { G.exp -= expNeed(G.lv); G.lv++; allocate(G, CFG.statPerLevel, G.role === 'None' ? [2, 1, 2, 1, 1, 0] : ROLES[G.role]); log(`เลเวลอัป! Lv${G.lv}`); } }
function save(quiet) { if (!G) return; G.lastSeen = Date.now(); localStorage.setItem(KEY(slotIdx), JSON.stringify(G)); if (!quiet) log('เซฟแล้ว'); }
function load(i) {
  const raw = localStorage.getItem(KEY(i)); if (!raw) return null; const g = JSON.parse(raw); if (g.v !== 3) return null;
  g.t0 = g.t0 || Date.now(); g.market = g.market || { p: {}, t: {} }; g.elems = g.elems || []; g.masters = g.masters || {}; g.racial = g.racial || [0, 1]; g.leader = g.leader || 'L009'; g.skills = (g.skills || []).filter((id) => COMMON[id] || UNIQUE[id]); if (g.skills.length < 6) g.skills = START_SKILLS.slice();
  for (const k in g.equip) if (typeof g.equip[k] === 'string') g.equip[k] = mkItem(g.equip[k]); g.eqbag = (g.eqbag || []).map((x) => (typeof x === 'string' ? mkItem(x) : x)); // ย้ายเซฟเก่า (อุปกรณ์เป็นชื่อ)
  regen(g, Date.now() - (g.lastSeen || Date.now())); return g;
}

/* ============ 8) หน้าจอหลัก ============ */
const show = (id) => ['title', 'create', 'game'].forEach((x) => $(x).classList.toggle('hidden', x !== id));
function renderSlots() {
  $('slots').innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const g = load(i), d = document.createElement('div'); d.className = 'slot';
    d.innerHTML = '<span>' + (g ? `${i + 1}) ${g.name} · ${g.race} · Lv${g.lv} · ${g.role}` : `${i + 1}) ว่าง`) + '</span>';
    const b = document.createElement('button'); b.textContent = g ? 'เล่นต่อ' : 'สร้าง'; b.onclick = () => { slotIdx = i; if (g) { G = g; startGame(); } else openCreate(); }; d.appendChild(b);
    if (g) { const x = document.createElement('button'); x.textContent = 'ลบ'; x.onclick = () => { if (confirm('ลบเซฟนี้?')) { localStorage.removeItem(KEY(i)); renderSlots(); } }; d.appendChild(x); }
    $('slots').appendChild(d);
  }
}
function openCreate() {
  $('c-race').innerHTML = Object.keys(RACES).map((r) => `<option>${r}</option>`).join('');
  const upd = () => { const human = $('c-race').value === 'Human'; $('c-role').innerHTML = (human ? '<option>None</option>' : '') + Object.keys(ROLES).map((r) => `<option>${r}</option>`).join('');
    $('c-note').textContent = human ? 'Human: ธาตุกลาง (รับ ×1.25 ทุกธาตุ) ยังไม่มีธาตุสกิล ต้องเรียนจากปรมาจารย์เอง ได้ EXP เพิ่มเมื่อสู้มอนสเตอร์ที่เลเวลสูงกว่า' : 'ธาตุร่างกาย: ' + RACES[$('c-race').value][5].join(' / '); };
  $('c-race').onchange = upd; upd(); show('create');
}
function hudHtml() {
  const s = stats(G), bar = (c, v, m) => `<span class="bar ${c}"><i style="width:${Math.max(0, Math.min(100, 100 * v / m))}%"></i></span>`;
  $('hud').innerHTML = `<b>${G.name}</b> ${tp('Lv' + G.lv, 'เลเวลของตัวละคร — EXP ถัดไป ' + expNeed(G.lv))} ${G.role === 'None' ? '' : G.role} ` +
    tp(`HP ${bar('hp', G.hp, s.hp)} ${Math.round(G.hp)}/${s.hp}`, 'พลังชีวิต — หมดแล้วคุณจะแพ้ ฟื้นเองตามเวลา (เต็มใน 5 นาที) หรือใช้โพชั่น/ค่าย') + ' ' +
    tp(`MP ${bar('mp', G.mp, s.mp)} ${Math.round(G.mp)}/${s.mp}`, 'พลังเวท — ใช้กับสกิลและท่าเผ่า ไม่ฟื้นระหว่างต่อสู้ (นอกต่อสู้เต็มใน 4 นาที)') + ' ' +
    tp(`EXP ${bar('xp', G.exp, expNeed(G.lv))}`, `ประสบการณ์ ${G.exp}/${expNeed(G.lv)}`) + ' · ' + tp(isNight() ? '🌙 กลางคืน' : '☀ กลางวัน', 'เวลาโลกวนรอบ 4 ชม. · กลางคืนศัตรูดุขึ้น') + ' · ' + tp(G.gold + ' G', 'เงิน — ไม่เพิ่มตามเลเวล ได้จากการขายของ') + (G.regenBuff ? ' · ' + tp('🌿', 'ฟื้นต่อเนื่องจากค่าย') : '');
  const u = bagUse(G); $('info').textContent = `${G.where === 'town' ? 'อยู่ในเมือง' : 'ก้าว ' + G.steps} · กระเป๋า ${u.slots}/${CFG.capSlots} ช่อง ${u.lt.toFixed(1)}/${CFG.capLT} LT`;
}
// สีของแผนที่: พื้น/ทางเป็นจุด (ถนนเทาอ่อน หญ้าเขียวหม่น) · ต้นไม้เขียว · น้ำตื้นฟ้า · น้ำลึกน้ำเงิน · หิน/กำแพงเทาเข้ม · ผู้เล่น/NPC ขาว
const TCLS = { '.': 'mr', ',': 'mg', T: 'mt', '~': 'mwt', '≈': 'mdp', '^': 'mk', '#': 'mk', '⌂': 'mh', M: 'mm' };
function drawMap() {
  const isTown = G.where === 'town'; $('map').classList.toggle('hidden', isTown); $('town').classList.toggle('hidden', !isTown);
  if (!isTown) {
    const np = NPCS.map((n) => npcPos(n)).filter(Boolean), ox = Math.max(0, Math.min(MAP[0].length - VW, G.x - 25)), oy = Math.max(0, Math.min(MAP.length - VH, G.y - 9));
    $('map').innerHTML = MAP.slice(oy, oy + VH).map((row, j) => row.slice(ox, ox + VW).split('').map((c, i) => { const x = ox + i, y = oy + j;
      if (x === G.x && y === G.y) return '<b class="mp">@</b>'; if (G.camp && G.camp.x === x && G.camp.y === y) return '<b class="ms">S</b>'; if (np.some((p) => p.x === x && p.y === y)) return '<b class="mp">N</b>';
      return `<span class="${TCLS[c]}">${c === ',' ? '.' : c}</span>`; }).join('')).join('\n');
    $('b-master').classList.toggle('hidden', !masterNear());
  }
  hudHtml(); panels();
}
function log(t, id = 'log') { const e = $(id); e.innerHTML += `<div>${t}</div>`; e.scrollTop = e.scrollHeight; }
function startGame() { MAP = genMap(); show('game'); $('log').innerHTML = ''; log('ใช้ปุ่มลูกศร/WASD เดิน — ⌂ ประตูเมือง · N ผู้คน · S ค่ายของคุณ · M ปรมาจารย์ธาตุ · วางเมาส์/คลิกที่ตัวอักษรเพื่อดูรายละเอียด'); drawMap(); if (G.where === 'town') townMenu(); loops(); }

/* ============ 9) หน้าต่างลอย: กระเป๋า (แท็บไอเทม/อุปกรณ์) / สถานะ ============ */
let _view = 'bag';
function openWin(html, noClose) { $('winbox').innerHTML = html + (noClose ? '' : '<p><button onclick="closeWin()">ปิด</button></p>'); $('win').classList.remove('hidden'); }
function closeWin() { $('win').classList.add('hidden'); if (G && MAP) drawMap(); }
const capBar = (v, m) => `<div class="cap ${v / m >= 0.95 ? 'full' : v / m >= 0.8 ? 'warn' : ''}"><i style="width:${Math.min(100, 100 * v / m)}%"></i></div>`;
const itemName = (it) => it.n + (it.plus ? ' +' + it.plus : '') + (it.el ? ' [' + it.el + ']' : '') + (it.gem ? ' ◆' + it.gem : '') + (it.dur <= 0 ? ' (พัง)' : '');
function eqTip(it) { const e = EQ[it.n]; let t = `${it.n} — ช่อง ${SLOT_NAME[e.slot] || 'เครื่องประดับ'}`; if (e.type) t += ` · ชนิด ${e.type}`; if (e.val) t += ` · ${e.magic ? 'MATK' : 'ATK'} ${Math.round(e.val * itemMul(it))}`; if (e.def) t += ` · DEF ${Math.round(e.def * itemMul(it))}`; for (const q in (e.bonus || {})) t += ` · ${q} +${e.bonus[q]}`;
  if (it.plus) t += ` · ตีบวก +${it.plus}`; if (it.el) t += ` · ธาตุอาวุธ ${it.el}`; if (it.gem) t += ` · อัญมณี ${it.gem} (${GEMS[it.gem]})`; return t + ` · ความทน ${it.dur}% · หนัก ${e.w} LT`; }
function eqPanel() { // ส่วนอุปกรณ์: ช่องที่สวมอยู่ + อุปกรณ์ที่พก (ถอด/สวม/ทิ้งได้ทันที)
  return '<h4>สวมใส่อยู่</h4><table>' + Object.keys(SLOT_NAME).map((k) => { const it = G.equip[k]; return `<tr><td>${SLOT_NAME[k]}</td><td>${it ? tp(itemName(it), eqTip(it)) : '<span class="dim">—</span>'}</td><td>${it ? `<button onclick="unequip('${k}')">ถอด</button>` : ''}</td></tr>`; }).join('') +
    '</table><h4>อุปกรณ์ในกระเป๋า</h4><table>' + (G.eqbag.length ? G.eqbag.map((it, i) => `<tr><td>${tp(itemName(it), eqTip(it))}</td><td><button onclick="equip(${i})">สวม</button> <button onclick="eqDrop(${i})">ทิ้ง</button></td></tr>`).join('') : '<tr><td class="dim">ไม่มี</td></tr>') + '</table>';
}
function bagWin(mode = 'map', tab = 'item') {
  _view = 'bag'; const u = bagUse(G); let h = `<h3>กระเป๋า</h3>ช่อง ${u.slots}/${CFG.capSlots}${capBar(u.slots, CFG.capSlots)}น้ำหนัก ${u.lt.toFixed(1)}/${CFG.capLT} LT${capBar(u.lt, CFG.capLT)}`;
  if (mode === 'map') h += `<div class="row"><button onclick="bagWin('map','item')" ${tab === 'item' ? 'disabled' : ''}>ไอเทม</button><button onclick="bagWin('map','eq')" ${tab === 'eq' ? 'disabled' : ''}>อุปกรณ์</button></div>`;
  if (tab === 'item' || mode === 'battle') {
    const junk = {}; G.junk.forEach((v) => (junk[v] = (junk[v] || 0) + 1)); h += '<table>';
    h += `<tr><td>${tp('โพชั่น', 'ฟื้น HP ' + CFG.potionHeal + ' ต่อขวด · ใช้เป็นวัตถุดิบตั้งค่ายขวดละ 3')} ×${G.inv.potion}</td><td><button onclick="useItem('potion','${mode}')" ${G.inv.potion ? '' : 'disabled'}>ใช้</button> ${mode === 'map' ? `<button onclick="drop('potion')" ${G.inv.potion ? '' : 'disabled'}>ทิ้ง 1</button>` : ''}</td></tr>`;
    if (mode === 'map') {
      if (G.inv.kit) h += `<tr><td>${tp('Forest Camp Kit', 'ชุดตั้งค่าย มีครั้งเดียวต่อเกม — ตั้งค่ายแล้วจะหายจากกระเป๋า ได้คืนเมื่อเก็บค่าย ทิ้งไม่ได้ ฝากคลังได้')}</td><td class="dim">ทิ้งไม่ได้</td></tr>`;
      if (G.inv.hammer) h += `<tr><td>${tp('ค้อนช่าง', 'ใช้ตั้งค่าย 1 ครั้งแล้วหาย — ตั้งใหม่ต้องซื้อใหม่')}</td><td><button onclick="drop('hammer')">ทิ้ง</button></td></tr>`;
      Object.keys(junk).sort((x, y) => x - y).forEach((v) => (h += `<tr><td>${tp('ของขยะ', 'ขายที่ร้านค้า หรือใช้เป็นวัตถุดิบที่โรงตีเหล็ก')} (ขาย ${v} G) ×${junk[v]}</td><td><button onclick="drop('junk',${v})">ทิ้ง 1</button></td></tr>`));
    }
    h += '</table>' + (mode === 'map' ? '<p class="dim">ของขยะนำไปขายที่ร้านค้า หรือใช้เป็นวัตถุดิบที่โรงตีเหล็ก</p>' : '');
  } else h += eqPanel();
  openWin(h);
}
function useItem(k, mode) { if (k === 'potion' && G.inv.potion > 0) { const s = stats(G); G.inv.potion--; G.hp = Math.min(s.hp, G.hp + CFG.potionHeal); log('ใช้โพชั่น', battle ? 'blog' : 'log'); } if (battle) { closeWin(); monsterTurn(); } else bagWin(mode); }
function drop(k, v) { if (k === 'junk') G.junk.splice(G.junk.indexOf(v), 1); else if (k === 'potion' || k === 'hammer') G.inv[k]--; bagWin('map'); } // Kit ทิ้งไม่ได้
const refreshEq = () => (_view === 'status' ? statusWin() : bagWin('map', 'eq'));
function equip(i) { const it = G.eqbag[i], sl = EQ[it.n].slot, t = sl === 'acc' ? (!G.equip.acc1 ? 'acc1' : (!G.equip.acc2 ? 'acc2' : 'acc1')) : sl; G.eqbag.splice(i, 1); if (G.equip[t]) G.eqbag.push(G.equip[t]); G.equip[t] = it; refreshEq(); }
function unequip(k) { if (G.equip[k]) { G.eqbag.push(G.equip[k]); G.equip[k] = null; } refreshEq(); }
function eqDrop(i) { G.eqbag.splice(i, 1); refreshEq(); }
const STAT_TIP = { STR: 'พลังโจมตีกายภาพ', AGI: 'ความเร็วและการหลบ (EVA)', VIT: 'HP และการป้องกัน', INT: 'MP และพลังเวท (MATK)', DEX: 'โอกาสโจมตีโดน (HIT) และคริติคอล', LUK: 'คริติคอล ดรอป และเหตุไม่คาดฝัน' };
function statusWin() { // หน้าต่างสถานะแบบ RO: ซ้าย = stat/ธาตุ/สกิล · ขวา = อุปกรณ์ (ถอด/สวมได้ทันที)
  _view = 'status'; const s = stats(G), r = RACES[G.race], st = G.st, e = eqSum(G), c = (k) => tp(`${k} ${st[k]}${e.bn[k] ? ' (+' + e.bn[k] + ')' : ''}`, STAT_TIP[k]);
  const left = `<h3>${G.name} <small>Lv${G.lv}</small></h3><p>เผ่า: ${tp('<b>' + G.race + '</b>', 'ธาตุร่างกาย ' + r[5].join(' / ') + ' — เป็นจุดอ่อน/จุดแข็งตามวงจรธาตุ')} · Role: ${tp('<b>' + (G.role === 'None' ? 'ไม่มี Role' : G.role) + '</b>', G.role === 'None' ? 'Human: อาวุธทุกชนิดได้โบนัสเล็กน้อย ใช้ได้เฉพาะสกิลที่ไม่ผูก Role' : 'ตรงกับอาวุธ ' + ROLE_TYPE[G.role] + ' ได้โบนัส ไม่ตรงถูกลดเล็กน้อย')}<br>ธาตุร่างกาย: ${r[5].join(' / ')} · ธาตุสกิลที่มี ${elemKnown(G).length}/${elemCap(G)}: ${elemKnown(G).join(', ') || 'ยังไม่มี'}<br>EXP ${G.exp}/${expNeed(G.lv)}</p>` +
    `<table><tr><th colspan=2>Status</th><th colspan=2>ค่าที่คำนวณ</th></tr><tr><td>${c('STR')}</td><td>${c('AGI')}</td><td>${tp('HP', 'พลังชีวิตสูงสุด')} ${Math.round(G.hp)}/${s.hp}</td><td>${tp('MP', 'พลังเวทสูงสุด')} ${Math.round(G.mp)}/${s.mp}</td></tr>` +
    `<tr><td>${c('VIT')}</td><td>${c('INT')}</td><td>${tp('ATK', 'พลังโจมตีกายภาพ รวมอาวุธและโบนัส Role')} ${s.atk}</td><td>${tp('MATK', 'พลังเวท อาวุธเวท (คทา/Rod) เพิ่มค่านี้')} ${s.matk}</td></tr>` +
    `<tr><td>${c('DEX')}</td><td>${c('LUK')}</td><td>${tp('DEF', 'การป้องกัน รวมเกราะ/หมวก/รองเท้า')} ${Math.round(s.def)}</td><td>${tp('SPD', 'ความเร็ว ใช้กับการหนี')} ${s.spd.toFixed(1)}</td></tr>` +
    `<tr><td colspan=2>${tp('HIT', 'โอกาสโจมตีโดน')} ${Math.round(s.hit)} / ${tp('EVA', 'โอกาสหลบ')} ${Math.round(s.eva)}</td><td colspan=2>${tp('Crit', 'โอกาสคริติคอล')} ${(s.crit * 100).toFixed(1)}%</td></tr></table>` +
    `<h4>สกิล</h4><p>${G.skills.map((i) => { const k = SKI(i); return tp(k.n, `ธาตุ ${k.el || 'Neutral'} · ${k.t === 'M' ? 'เวท' : k.t === 'P' ? 'กายภาพ' : k.t === 'H' ? 'ฟื้นฟู' : 'เสริม'} · Power ${k.pw || '-'} · Role ${k.role}`); }).join(' · ')}</p><h4>ท่าเผ่า</h4><p>${G.racial.map((i) => arts(G.race)[i].n).join(' · ')}</p>`;
  openWin(`<div class="cols"><div>${left}</div><div>${eqPanel()}</div></div>`);
}

/* ============ 10) เควส + ไดอารี่บท + ผู้คนใกล้ตัว (ไม่ผูกเลเวล: เควสหลักไล่ตามลำดับ) ============ */
const qDone = (id) => QUESTS[id].obj.map((o) => Math.min(o.n, o.k === 'kill' ? (G.quests[id].prog[o.t] || 0) : o.k === 'junk' ? G.junk.length : G.inv.potion));
const qTotal = (id) => QUESTS[id].obj.reduce((a, o) => a + o.n, 0);
const qPct = (id) => (G.quests[id].state === 'done' ? 100 : Math.round(100 * qDone(id).reduce((a, b) => a + b, 0) / qTotal(id)));
const qReady = (id) => QUESTS[id].obj.every((o, i) => qDone(id)[i] >= o.n);
function questKill(name) { Object.keys(G.quests).forEach((id) => { const q = G.quests[id]; if (q.state === 'active' && QUESTS[id].obj.some((o) => o.k === 'kill' && o.t === name)) { q.prog[name] = (q.prog[name] || 0) + 1; if (qReady(id)) log(`เควส "${QUESTS[id].title}" ครบเงื่อนไข — ไปส่งที่ Guild`); } }); }
function qAccept(id) { G.quests[id] = { state: 'active', prog: {} }; log(`รับเควส: ${QUESTS[id].title}`); guildWin(); panels(); }
function qTurn(id) {
  if (!qReady(id)) return; const q = QUESTS[id];
  q.obj.forEach((o) => { if (o.k === 'junk') G.junk.splice(0, o.n); if (o.k === 'potion') G.inv.potion -= o.n; });
  G.quests[id].state = 'done'; G.gold += q.reward.gold; gainExp(q.reward.exp); log(`สำเร็จเควส "${q.title}" +${q.reward.gold} G +${q.reward.exp} EXP`); save(true); guildWin(); panels(); hudHtml();
}
function curMain() { let c = null; MAIN_ORDER.forEach((id, i) => { if (G.quests[id]) c = i; }); return c; }
function panels() {
  // ไดอารี่ของบทปัจจุบัน (เฉพาะชื่อบท + บันทึก lore ที่ปลดล็อกตามความคืบหน้าของเควสหลัก)
  const c = curMain(), d = $('diary');
  if (c === null) d.innerHTML = '<b>ไดอารี่</b><br><span class="dim">ยังไม่ได้รับเควสหลัก — ไปคุยที่ Guild ในเมือง</span>';
  else { const id = MAIN_ORDER[c], q = QUESTS[id], st = G.quests[id], n = 1 + (qPct(id) >= 50 ? 1 : 0) + (st.state === 'done' ? 1 : 0);
    d.innerHTML = `<b>บทที่ ${c + 1} — ${q.title}</b>` + q.diary.slice(0, n).map((t) => `<p>${t}</p>`).join('') + (n < 3 ? '<p class="dim">… หน้าถัดไปจะปรากฏเมื่อคุณก้าวหน้าในเควส</p>' : ''); }
  d.scrollTop = 0;
  // ผู้คนในระยะ 5 ช่อง
  const near = G.where === 'town' ? TOWN_NPCS : NPCS.filter((n) => { const p = npcPos(n); return p && Math.abs(p.x - G.x) <= 5 && Math.abs(p.y - G.y) <= 5; }), tick = Math.floor(Date.now() / CFG.npcMs);
  $('npcnear').innerHTML = '<b>ผู้คนใกล้ตัว</b>' + (near.length ? near.map((n) => `<div><b>${n.n}</b>: “${n.lines[tick % n.lines.length]}”</div>`).join('') : '<div class="dim">' + (isNight() ? 'กลางคืน ชาวบ้านกลับเข้าเมืองกันหมดแล้ว' : 'ไม่มีใครอยู่ในระยะ 5 ช่อง') + '</div>');
  // นักผจญภัยในพื้นที่ (กิจวัตรตามเวลาจริง) + ข่าวลือจากคนที่เพิ่งกลับ
  const tN = Date.now(); $('advs').innerHTML = '<b>นักผจญภัยในพื้นที่</b>' + ADV.map((a) => `<div>${tp(a.n + ' ' + a.race + ' ' + a.role + ' Lv' + advLv(a), 'บุคลิก ' + a.pers + ' — ออกสำรวจรอบละ ' + EXPL[a.pers] + ' นาที')} <span class="dim">${ADV_TXT[advState(a, tN)]}</span></div>`).join('') +
    ADV.filter((a) => advState(a, tN) === 'sell').map((a) => `<div class="rumor">ข่าวลือ — <b>${a.n}</b>: “${a.rumor[Math.floor(tN / 60000 / (40 + EXPL[a.pers])) % a.rumor.length]}”</div>`).join('');
  // กระดานเควส (ป้าย MAIN/SIDE + ความคืบหน้า + สิ่งที่ต้องทำต่อ)
  const ids = Object.keys(G.quests), act = ids.filter((i) => G.quests[i].state !== 'done'), done = ids.filter((i) => G.quests[i].state === 'done');
  $('quests').innerHTML = '<b>เควส</b>' + (act.length ? act.map((id) => { const q = QUESTS[id], dn = qDone(id), ready = qReady(id);
    return `<div class="q">${tp(`<span class="badge ${q.type}">${q.type === 'main' ? 'MAIN' : 'SIDE'}</span>`, q.type === 'main' ? 'เควสหลัก — ต้องทำตามลำดับ ไม่ผูกเลเวล ฟาร์มเลเวลก่อนได้' : 'เควสรอง — ทำเมื่อไหร่ก็ได้')} ${q.title} <span class="dim">(${qPct(id)}%)</span><div class="cap"><i style="width:${qPct(id)}%"></i></div>` +
      q.obj.map((o, i) => `<div class="dim">${dn[i] >= o.n ? '✓' : '○'} ${o.txt} ${dn[i]}/${o.n}</div>`).join('') + `<div>${ready ? 'ต่อไป: ไปส่งเควสที่ Guild (' + q.giver + ')' : 'ต่อไป: ' + q.obj.find((o, i) => dn[i] < o.n).txt}</div></div>`; }).join('') : '<div class="dim">ไม่มีเควสที่กำลังทำ</div>') + (done.length ? `<div class="dim">สำเร็จแล้ว ${done.length}: ${done.map((i) => QUESTS[i].title).join(', ')}</div>` : '');
}

/* ============ 11) สำรวจ + ประตูเมือง ============ */
function move(dx, dy) {
  if (battle || G.where === 'town' || !$('win').classList.contains('hidden')) return;
  const nx = G.x + dx, ny = G.y + dy, c = (MAP[ny] || '')[nx]; if (!c || !TILES[c] || !TILES[c][0]) return;
  G.x = nx; G.y = ny; G.steps++;
  if (c === '⌂') { G.where = 'town'; log('เข้าเมือง'); townMenu(); } else if (Math.random() < CFG.encounterBase * TILES[c][1]) startBattle();
  drawMap();
}

/* ============ 12) เมือง ASCII (คลิกสถานที่) ============ */
const SPOT = (act, txt, tip) => `<span class="spot" data-tip="${tip}" onclick="townAct('${act}')">${txt}</span>`;
const CI = (cls, t) => `<i class="${cls}">${t}</i>`;
function house(act, label, tip, roof) { // บ้าน ASCII กว้าง 11 ตัวอักษร (ป้ายกลาง ≤ 7 ตัว) คลิกที่ป้ายเพื่อเข้า
  const pad = Math.floor((7 - label.length) / 2), t = ' '.repeat(pad) + label + ' '.repeat(7 - label.length - pad);
  return [CI(roof, '    ___    '), CI(roof, '   /   \\   '), CI(roof, '  /_____\\  '), CI('wl', ' |') + SPOT(act, t, tip) + CI('wl', '| '), CI('wl', ' |___') + CI('dr', '▓') + CI('wl', '___| ')];
}
const FOUNTAIN = [CI('tw', '    _|_    '), CI('tw', '  .-~~~-.  '), CI('tw', ' ( ~ ~ ~ ) '), CI('wl', "  '-._.-'  "), CI('tw', '   ~ ~ ~   ')];
const TREE = [CI('tg', '    /\\     '), CI('tg', '   /  \\    '), CI('tg', '  /____\\   '), CI('dr', '    ||     '), '           '];
function townMenu() { // เมืองแบบ ASCII สี: ไม่มีตัวละครเดิน คลิกแต่ละสถานที่เพื่อทำกิจกรรม
  const rows = [[house('guild', 'GUILD', 'Guild — รับ/ส่งเควส บทเรียน Safe camp', 'rb'), house('shop', 'SHOP', 'ร้านค้า — ซื้อของใช้/ขายของขยะ', 'rg'), house('inn', 'INN', 'โรงเตี๊ยม — ฟื้นเต็ม ' + CFG.innPrice + ' G', 'rf')],
                [house('smith', 'SMITH', 'โรงตีเหล็ก — ซื้อขาย/สร้าง/ซ่อม/ตีบวก/ธาตุอาวุธ/อัญมณี', 'rf'), FOUNTAIN, house('wh', 'STORAGE', 'คลังเก็บของ (ฝาก Kit ได้)', 'rb')],
                [house('camp', 'CAMP', 'ค่าย — ฟื้นครึ่ง ' + CFG.campPrice + ' G', 'rg'), TREE, house('sp', 'SAVE', 'NPC เซฟ — บันทึกจุดกลับ', 'rb')]];
  let art = '\n' + CI('ty', '        ✦ ~ ~ ~   S T A R T E R   V I L L A G E   ~ ~ ~ ✦') + '\n' + CI('dim', '        ' + (isNight() ? '. * .  โคมไฟตามทางสว่างขึ้น ลมเงียบ  . * .' : '.  ควันจากปล่องลอยขึ้นเบา ๆ กลางวัน  .')) + '\n\n';
  rows.forEach((row) => { for (let i = 0; i < 5; i++) art += '    ' + row.map((h) => h[i]).join('      ') + '\n'; art += '\n'; });
  art += CI('mr', '  ═══════════════════════  ถนนหลวง  ═══════════════════════') + '\n   ' + SPOT('leave', '[ GATE >> ออกจากเมือง ]', 'ออกไปสำรวจ') + '\n';
  $('town').innerHTML = '<pre class="townart">' + art + '</pre><p class="dim">คลิกที่ป้ายของแต่ละสถานที่ · GUILD=กิลด์ · SHOP=ร้านค้า · INN=โรงเตี๊ยม · SMITH=โรงตีเหล็ก · CAMP=ค่าย · STORAGE=คลัง · SAVE=จุดเซฟ · GATE=ออกจากเมือง</p>';
  drawMap();
}
function townAct(k) {
  const s = stats(G);
  if (k === 'inn' || k === 'camp') { const p = k === 'inn' ? CFG.innPrice : CFG.campPrice; if (G.gold < p) return log('เงินไม่พอ'); G.gold -= p; G.hp = k === 'inn' ? s.hp : Math.max(G.hp, s.hp / 2); G.mp = k === 'inn' ? s.mp : Math.max(G.mp, s.mp / 2); log(k === 'inn' ? 'พักที่โรงเตี๊ยม ฟื้นเต็ม' : 'พักที่ค่าย ฟื้นครึ่งหนึ่ง ที่เหลือฟื้นเอง'); drawMap(); }
  else if (k === 'shop') shopWin(); else if (k === 'smith') smithWin(); else if (k === 'wh') whWin();
  else if (k === 'sp') { save(); log('บันทึกจุดกลับที่เมืองนี้แล้ว'); }
  else if (k === 'guild') guildWin();
  else { G.where = 'map'; G.x = 3; G.y = 13; log('ออกจากเมือง'); drawMap(); }
}
function shopWin() { // ร้านค้าทั่วไป: ของใช้ + ขายของขยะ (อุปกรณ์อยู่ที่โรงตีเหล็ก)
  const m = mktMult('junk'), sum = G.junk.reduce((x, v) => x + Math.round(v * m), 0), pp = mktPrice('potion', CFG.potionPrice), hp = mktPrice('hammer', CFG.hammerPrice);
  openWin(`<h3>ร้านค้า</h3><p>เงิน ${G.gold} G <span class="dim">· ราคาแกว่งตามอุปสงค์/อุปทาน (▲ แพงขึ้น ▼ ถูกลง) จากนักผจญภัยและการซื้อขายของคุณ</span></p><table><tr><td>${tp('โพชั่น', 'ฟื้น HP ' + CFG.potionHeal + ' · ราคาฐาน ' + CFG.potionPrice + ' G ขยับตามจำนวนนักผจญภัยที่มาซื้อ')} (${pp} G${mktArrow('potion')})</td><td><button onclick="buy('potion')">ซื้อ 1</button></td></tr>` +
      `<tr><td>${tp('ค้อนช่าง', 'ใช้ตั้งค่าย 1 ครั้งแล้วหาย')} (${hp} G${mktArrow('hammer')})</td><td><button onclick="buy('hammer')" ${G.inv.hammer ? 'disabled' : ''}>ซื้อ</button></td></tr>` +
      `<tr><td>${tp('ขายของขยะทั้งหมด', 'ราคารับซื้อแกว่งตามจำนวนนักผจญภัยที่ขายของอยู่ · ตัวคูณตอนนี้ ×' + m.toFixed(2))} (${G.junk.length} ชิ้น = ${sum} G${mktArrow('junk')})</td><td><button onclick="sellJunk()" ${G.junk.length ? '' : 'disabled'}>ขาย</button></td></tr></table><p class="dim">ซื้อ/ขายอาวุธ เกราะ เครื่องประดับ ไปที่ SMITH</p>`);
}
function buy(k) { const p = mktPrice(k, k === 'potion' ? CFG.potionPrice : CFG.hammerPrice), w = k === 'potion' ? CFG.wPotion : CFG.wHammer; if (G.gold < p) return; if (!canAdd(w)) { alert('กระเป๋าเต็ม — เปิดกระเป๋าเพื่อทิ้งของก่อน'); return; } G.gold -= p; G.inv[k]++; mktSet(k, mktOwn(k) + CFG.mkPlayerStep); shopWin(); }
function sellJunk() { const m = mktMult('junk'), sum = G.junk.reduce((x, v) => x + Math.round(v * m), 0), n = G.junk.length; G.gold += sum; G.junk = []; mktSet('junk', mktOwn('junk') - CFG.mkPlayerStep * n); log(`ขายของขยะ ${n} ชิ้น ได้ ${sum} G`); shopWin(); }
/* ===== โรงตีเหล็ก: ซื้อ/ขาย/สร้าง/ซ่อม/ตีบวก/ธาตุอาวุธ/อัญมณี (ชีต Equipment/Crafting — ตัวเลข mockup) ===== */
const allEq = () => Object.keys(G.equip).filter((k) => G.equip[k]).map((k) => ({ it: G.equip[k] })).concat(G.eqbag.map((it) => ({ it })));
const priceOf = (it) => EQ[it.n].price || 80, ELEMS = ['Fire', 'Water', 'Earth', 'Thunder', 'Light', 'Dark'], REFINE = [0.9, 0.75, 0.6, 0.4, 0.25];
const sellPrice = (it) => Math.max(1, Math.round(priceOf(it) * 0.4 * (1 + 0.1 * it.plus) * (0.5 + 0.5 * it.dur / 100)));
const repairCost = (it) => Math.ceil((100 - it.dur) * Math.max(1, priceOf(it) / 100)), refineCost = (it) => Math.round(Math.max(priceOf(it), 300) * (it.plus + 1) * 0.5);
const spendJunk = (n) => { if (G.junk.length < n) return false; G.junk.sort((x, y) => x - y).splice(0, n); return true; };
function smithWin(tab = 'buy') {
  const T = [['buy', 'ซื้อ'], ['sell', 'ขาย'], ['craft', 'สร้าง'], ['repair', 'ซ่อม'], ['refine', 'ตีบวก'], ['elem', 'ธาตุอาวุธ'], ['gem', 'อัญมณี']], L = allEq(), nm = (it) => tp(itemName(it), eqTip(it)), type = (n) => EQ[n].type || SLOT_NAME[EQ[n].slot] || 'เครื่องประดับ';
  let h = `<h3>โรงตีเหล็ก</h3><p>เงิน ${G.gold} G · ของขยะ ${G.junk.length} ชิ้น <span class="dim">(ใช้เป็นวัตถุดิบสร้าง/ใส่ธาตุ)</span></p><div class="row">${T.map(([k, n]) => `<button onclick="smithWin('${k}')" ${k === tab ? 'disabled' : ''}>${n}</button>`).join('')}</div><table>`;
  if (tab === 'buy') h += Object.keys(EQ).filter((n) => EQ[n].price).map((n) => `<tr><td>${tp(n, eqTip(mkItem(n)))}</td><td>${type(n)}</td><td>${mktPrice('eq', EQ[n].price)} G${mktArrow('eq')}</td><td><button onclick="buyEq('${n}')">ซื้อ</button></td></tr>`).join('');
  if (tab === 'sell') h += G.eqbag.length ? G.eqbag.map((it, i) => `<tr><td>${nm(it)}</td><td>${sellPrice(it)} G</td><td><button onclick="sellEq(${i})">ขาย</button></td></tr>`).join('') : '<tr><td class="dim">ไม่มีอุปกรณ์ในกระเป๋า (ถอดของที่สวมออกมาก่อนจึงขายได้)</td></tr>';
  if (tab === 'craft') h += '<tr><td class="dim" colspan=4>สร้างจากทองและของขยะ 6 ชิ้น (ของขยะที่ราคาต่ำสุดถูกใช้ก่อน)</td></tr>' + Object.keys(EQ).filter((n) => EQ[n].price).map((n) => `<tr><td>${tp(n, eqTip(mkItem(n)))}</td><td>${type(n)}</td><td>${Math.round(EQ[n].price * 0.6)} G + ขยะ 6</td><td><button onclick="craftEq('${n}')">สร้าง</button></td></tr>`).join('');
  if (tab === 'repair') h += L.map((x, i) => `<tr><td>${nm(x.it)}</td><td>ความทน ${x.it.dur}%</td><td>${repairCost(x.it)} G</td><td><button onclick="repairEq(${i})" ${x.it.dur >= 100 ? 'disabled' : ''}>ซ่อม</button></td></tr>`).join('');
  if (tab === 'refine') h += L.map((x, i) => `<tr><td>${nm(x.it)}</td><td>${x.it.plus >= 5 ? 'สูงสุด' : 'โอกาส ' + Math.round(REFINE[x.it.plus] * 100) + '%'}</td><td>${x.it.plus >= 5 ? '-' : refineCost(x.it) + ' G'}</td><td><button onclick="refineEq(${i})" ${x.it.plus >= 5 ? 'disabled' : ''}>ตีบวก</button></td></tr>`).join('') + '<tr><td class="dim" colspan=4>ล้มเหลวเสียเฉพาะทอง ไม่ลดระดับ (ต้นแบบ) · แต่ละระดับ +10% ของค่าหลัก</td></tr>';
  if (tab === 'elem') h += '<tr><td class="dim" colspan=4>ใส่ธาตุให้อาวุธ 800 G + ขยะ 3 — การโจมตีไร้ธาตุของอาวุธนั้นจะเป็นธาตุที่เลือก</td></tr>' + L.filter((x) => EQ[x.it.n].slot === 'weapon').map((x, i) => `<tr><td>${nm(x.it)}</td><td colspan=3>${ELEMS.map((el) => `<button onclick="addElem(${L.indexOf(x)},'${el}')">${el}</button>`).join('')}</td></tr>`).join('');
  if (tab === 'gem') h += '<tr><td class="dim" colspan=4>ใส่อัญมณี 500 G ต่อชิ้น (ทับของเดิมได้)</td></tr>' + L.map((x, i) => { const sl = EQ[x.it.n].slot, ok = sl === 'weapon' ? [EQ[x.it.n].magic ? 'Sapphire' : 'Ruby', 'Topaz'] : (sl === 'acc' ? ['Topaz'] : ['Emerald', 'Topaz']); return `<tr><td>${nm(x.it)}</td><td colspan=3>${ok.map((g) => tp(`<button onclick="socket(${i},'${g}')">${g}</button>`, GEMS[g])).join('')}</td></tr>`; }).join('');
  openWin(h + '</table>');
}
function buyEq(n) { const e = EQ[n], p = mktPrice('eq', e.price); if (G.gold < p) return alert('เงินไม่พอ'); if (!canAdd(e.w)) return alert('กระเป๋าเต็ม'); G.gold -= p; G.eqbag.push(mkItem(n)); mktSet('eq', mktOwn('eq') + CFG.mkPlayerStep); log('ซื้อ ' + n); smithWin('buy'); }
function sellEq(i) { const it = G.eqbag[i]; G.gold += sellPrice(it); G.eqbag.splice(i, 1); log('ขาย ' + it.n); smithWin('sell'); }
function craftEq(n) { const e = EQ[n], p = Math.round(e.price * 0.6); if (G.gold < p || G.junk.length < 6) return alert('ทองหรือของขยะไม่พอ'); if (!canAdd(e.w)) return alert('กระเป๋าเต็ม'); G.gold -= p; spendJunk(6); G.eqbag.push(mkItem(n)); log('สร้าง ' + n); smithWin('craft'); }
function repairEq(i) { const it = allEq()[i].it, c = repairCost(it); if (G.gold < c) return alert('เงินไม่พอ'); G.gold -= c; it.dur = 100; log('ซ่อม ' + it.n); smithWin('repair'); }
function refineEq(i) { const it = allEq()[i].it, c = refineCost(it); if (G.gold < c) return alert('เงินไม่พอ'); G.gold -= c; if (Math.random() < REFINE[it.plus]) { it.plus++; log(`ตีบวกสำเร็จ! ${it.n} +${it.plus}`); } else log(`ตีบวกล้มเหลว (เสีย ${c} G) ${it.n} ยังเป็น +${it.plus}`); smithWin('refine'); }
function addElem(i, el) { const it = allEq()[i].it; if (G.gold < 800 || G.junk.length < 3) return alert('ทองหรือของขยะไม่พอ'); G.gold -= 800; spendJunk(3); it.el = el; log(`ใส่ธาตุ ${el} ให้ ${it.n}`); smithWin('elem'); }
function socket(i, g) { const it = allEq()[i].it; if (G.gold < 500) return alert('เงินไม่พอ'); G.gold -= 500; it.gem = g; log(`ใส่ ${g} ให้ ${it.n}`); smithWin('gem'); }
function whWin() {
  const wj = G.wh.junk.length;
  openWin(`<h3>คลังเก็บของ</h3><table><tr><td>โพชั่น ในคลัง ×${G.wh.potion}</td><td><button onclick="whMove('p',1)" ${G.inv.potion ? '' : 'disabled'}>ฝาก 1</button> <button onclick="whMove('p',-1)" ${G.wh.potion ? '' : 'disabled'}>ถอน 1</button></td></tr>` +
      `<tr><td>${tp('Forest Camp Kit', 'ทิ้งไม่ได้ แต่ฝากคลังได้')} ในคลัง ×${G.wh.kit}</td><td><button onclick="whMove('k',1)" ${G.inv.kit ? '' : 'disabled'}>ฝาก</button> <button onclick="whMove('k',-1)" ${G.wh.kit ? '' : 'disabled'}>ถอน</button></td></tr>` +
      `<tr><td>ของขยะ ในคลัง ×${wj}</td><td><button onclick="whMove('j',1)" ${G.junk.length ? '' : 'disabled'}>ฝากทั้งหมด</button> <button onclick="whMove('j',-1)" ${wj ? '' : 'disabled'}>ถอนทั้งหมด</button></td></tr></table>`);
}
function whMove(k, d) {
  if (k === 'p') { if (d > 0 && G.inv.potion) { G.inv.potion--; G.wh.potion++; } else if (d < 0 && G.wh.potion && canAdd(CFG.wPotion)) { G.wh.potion--; G.inv.potion++; } }
  else if (k === 'k') { if (d > 0 && G.inv.kit) { G.inv.kit--; G.wh.kit++; } else if (d < 0 && G.wh.kit && canAdd(CFG.wKit)) { G.wh.kit--; G.inv.kit++; } }
  else if (d > 0) { G.wh.junk.push(...G.junk); G.junk = []; } else { const take = []; while (G.wh.junk.length && canAdd(CFG.wJunk * (take.length + 1))) take.push(G.wh.junk.pop()); G.junk.push(...take); }
  whWin();
}
function guildWin() { // บทเรียน Safe camp + กระดานเควส: เควสหลักรับได้ตามลำดับ (ไม่ผูกเลเวล) เควสรองรับได้ทุกเมื่อ
  const L = ['บทที่ 1: ของที่ต้องมี — Kit (มีครั้งเดียวต่อเกม), ค้อน (ใช้แล้วหาย), โพชั่น 3 ขวด', 'บทที่ 2: พื้นที่ที่เหมาะสม — ถนน หญ้า ที่โล่งรอบตัว 3×3', 'บทที่ 3: พื้นที่ต้องห้าม — ใกล้กำแพง ป่า น้ำ เขา ประตูเมือง และระหว่างต่อสู้'];
  let h = '<h3>Guild</h3><h4>บทเรียน Safe camp</h4><p>' + (G.lesson >= 3 ? 'เรียนครบแล้ว' : L[G.lesson]) + '</p>' + (G.lesson >= 3 ? '' : '<button onclick="lessonNext()">เรียนต่อ</button>') + '<h4>กระดานเควส</h4><table>';
  const nextMain = MAIN_ORDER.find((id) => !G.quests[id]), mainOk = nextMain && MAIN_ORDER.indexOf(nextMain) === 0 || (nextMain && G.quests[MAIN_ORDER[MAIN_ORDER.indexOf(nextMain) - 1]].state === 'done');
  const row = (id, btn) => `<tr><td>${tp(`<span class="badge ${QUESTS[id].type}">${QUESTS[id].type === 'main' ? 'MAIN' : 'SIDE'}</span>`, QUESTS[id].type === 'main' ? 'เควสหลัก ต้องทำตามลำดับ' : 'เควสรอง')} ${QUESTS[id].title}<div class="dim">ผู้ให้: ${QUESTS[id].giver} · รางวัล ${QUESTS[id].reward.gold} G / ${QUESTS[id].reward.exp} EXP</div></td><td>${btn}</td></tr>`;
  if (nextMain && mainOk) h += row(nextMain, `<button onclick="qAccept('${nextMain}')">รับ</button>`);
  Object.keys(QUESTS).filter((id) => QUESTS[id].type === 'side' && !G.quests[id]).forEach((id) => (h += row(id, `<button onclick="qAccept('${id}')">รับ</button>`)));
  Object.keys(G.quests).filter((id) => G.quests[id].state === 'active').forEach((id) => (h += row(id, `<button onclick="qTurn('${id}')" ${qReady(id) ? '' : 'disabled'}>ส่งเควส (${qPct(id)}%)</button>`)));
  openWin(h + '</table>');
}
function lessonNext() { G.lesson++; if (G.lesson >= 3 && !G.kitGiven) { if (canAdd(CFG.wKit)) { G.inv.kit++; G.kitGiven = 1; log('ได้รับ Forest Camp Kit (ครั้งเดียวต่อเกม)'); } else { G.lesson = 2; return alert('กระเป๋าเต็ม — ทิ้งของก่อน'); } } guildWin(); }

/* ============ 13) Safe camp ที่ต้องคราฟจริง (ชีต SafeCamp) ============ */
const campTerrain = (c) => c === '.' || c === ',';
function campOk() {
  if (battle || G.where !== 'map') return 'ทำไม่ได้ตอนนี้'; if (G.camp) return 'คุณมีค่ายอยู่แล้ว — ต้องเก็บค่ายเดิมก่อน (ตั้งได้ทีละ 1 ค่าย)';
  if (!G.inv.kit) return 'ต้องมี Forest Camp Kit ในกระเป๋า (มีครั้งเดียวต่อเกม — ได้จาก Guild หรือเก็บค่ายคืน)'; if (!G.inv.hammer) return 'ต้องมีค้อนช่าง (ซื้อที่ร้านค้า ใช้แล้วหาย)'; if (G.inv.potion < CFG.campPotions) return 'ต้องมีโพชั่น 3 ขวด';
  if (Date.now() < G.campCd) return 'รอคูลดาวน์หลังเก็บค่าย ' + Math.ceil((G.campCd - Date.now()) / 1000) + ' วินาที';
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = (MAP[G.y + dy] || '')[G.x + dx]; if (!c || !campTerrain(c)) return 'ต้องมีที่โล่ง 3×3 บนถนน/หญ้า (รอบตัวมีกำแพง ป่า น้ำ เขา หรือประตู)'; }
  return '';
}
function campBtn() {
  if (G.camp) { if (G.camp.x === G.x && G.camp.y === G.y) return openWin(`<h3>ค่ายของคุณ</h3><p>ใช้โพชั่น 3 ขวดเพื่อฟื้นทันที (+15%) และฟื้นต่อเนื่อง 2 นาที</p><button onclick="campUse()" ${G.inv.potion >= 3 ? '' : 'disabled'}>ใช้ค่าย</button> <button onclick="campPack()">เก็บแคมป์ (ได้ Kit คืน · คูลดาวน์ 5 นาที)</button>`); return log(`ค่ายของคุณอยู่ที่ (${G.camp.x},${G.camp.y}) — ไปที่ตำแหน่ง S เพื่อใช้หรือเก็บ`); }
  const why = campOk(); if (why) return log(why); log('กำลังตั้งแคมป์ (10 วินาที)...');
  setTimeout(() => { if (!G || battle || G.camp) return; if (Math.random() < CFG.ambush && TILES[(MAP[G.y] || '')[G.x]][1] > 0.3) { log('ถูกซุ่มโจมตี! ตั้งแคมป์ไม่สำเร็จ'); startBattle(); return; }
    G.inv.kit--; G.inv.hammer--; G.camp = { x: G.x, y: G.y }; campUse(true); log('ตั้งแคมป์สำเร็จ — Kit และค้อนถูกใช้ไป (Kit คืนเมื่อเก็บค่าย)'); drawMap(); save(true); }, CFG.campChannelMs);
}
function campUse(fromCraft) {
  if (G.inv.potion < CFG.campPotions) return; const s = stats(G); G.inv.potion -= CFG.campPotions;
  G.hp = Math.min(s.hp, G.hp + CFG.potionHeal * CFG.campPotions * CFG.campHeal); G.regenBuff = { until: Date.now() + CFG.campRegenMs, hp: s.hp * CFG.campRegen, mp: s.mp * CFG.campRegen };
  if (!fromCraft) { log('ใช้ค่าย'); closeWin(); } drawMap();
}
function campPack() { if (!canAdd(CFG.wKit)) return alert('กระเป๋าเต็ม — ต้องมีที่ว่างสำหรับ Kit'); G.camp = null; G.inv.kit++; G.campCd = Date.now() + CFG.campCdMs; log('เก็บแคมป์ ได้ Kit คืน (ตั้งใหม่ได้หลัง 5 นาที และต้องซื้อค้อนใหม่)'); closeWin(); }

/* ============ 13b) สกิล / ธาตุ / ปรมาจารย์ (SkillTiers, ElementMasters) ============ */
const bodyEl = (h) => (h.race === 'Human' ? [] : RACES[h.race][5].filter((e) => e !== 'Neutral'));
const elemKnown = (h) => bodyEl(h).concat(h.elems);
const elemCap = (h) => Math.max(bodyEl(h).length, Math.min(3, 1 + (h.quests.MQ3 ? 1 : 0) + (h.quests.MQ5 ? 1 : 0))); // ช่องธาตุ: 1 ตั้งแต่ต้น · ช่อง 2/3 ปลดล็อกตามเควสหลัก (mock แทนบท 3/6)
const kTip = (k) => `ธาตุ ${k.el || 'Neutral'} · ${k.t === 'M' ? 'เวท' : k.t === 'P' ? 'กายภาพ' : k.t === 'H' ? 'ฟื้นฟู' : 'เสริม'} · Power ${k.pw || '-'} · Role ${k.role || 'Any'}`;
function skillWin(mode) { // setup = ตอนสร้างตัวละคร (เลือก Common 5 + Unique 1 + ท่าเผ่า 2 + Leader) · edit = จัด Common ใหม่
  const av = Object.values(COMMON).filter((k) => (k.el === 'Neutral' || elemKnown(G).includes(k.el)) && usable(G, k)), un = Object.values(UNIQUE).filter((k) => usable(G, k));
  const cur = new Set(G.skills.filter((i) => COMMON[i] && av.some((k) => k.id === i))), uq = G.skills.find((i) => UNIQUE[i]);
  let h = `<h3>${mode === 'setup' ? 'เลือกสกิลเริ่มต้น' : 'จัดสกิล'}</h3><p class="dim">Common 5 ตัว${mode === 'setup' ? ' + Unique 1 + ท่าเผ่า 2 + Leader skill 1' : ''} — เห็นเฉพาะสกิลที่ธาตุและ Role ของคุณใช้ได้ ${G.race === 'Human' ? '(Human ยังไม่มีธาตุ: ได้เฉพาะสกิลไร้ธาตุ)' : ''}</p><h4>Common (เลือก 5)</h4><div class="skl">` +
    av.map((k) => `<label>${tp(`<input type="checkbox" name="c" value="${k.id}" ${cur.has(k.id) ? 'checked' : ''}> ${k.n}`, kTip(k))}</label>`).join('') + '</div>';
  if (mode === 'setup') h += '<h4>Unique (เลือก 1 — มีข้อแลก)</h4><div class="skl">' + un.map((k) => `<label>${tp(`<input type="radio" name="u" value="${k.id}" ${k.id === (uq && un.some((x) => x.id === uq) ? uq : un[0].id) ? 'checked' : ''}> ${k.n}`, kTip(k) + ' · ข้อแลกตามชื่อสกิล')}</label>`).join('') + '</div>' +
    '<h4>ท่าเผ่า (เลือก 2 จาก 6)</h4><div class="skl">' + arts(G.race).map((k, i) => `<label>${tp(`<input type="checkbox" name="r" value="${i}" ${i < 2 ? 'checked' : ''}> ${k.n}`, kTip(k))}</label>`).join('') + '</div>' +
    '<h4>Leader skill (ใช้ในศึกกลุ่ม)</h4><div class="skl">' + Object.keys(LEADERS).map((l, i) => `<label><input type="radio" name="l" value="${l}" ${i === 0 ? 'checked' : ''}> ${LEADERS[l]}</label>`).join('') + '</div>';
  openWin(h + `<p><button onclick="skOk('${mode}')">ยืนยัน</button></p><p id="sk-msg" class="dim"></p>`, mode === 'setup');
}
function skOk(mode) {
  const q = (n) => [...document.querySelectorAll(`#winbox input[name=${n}]:checked`)].map((x) => x.value), c = q('c'), msg = (t) => { $('sk-msg').textContent = t; };
  if (c.length !== 5) return msg('เลือก Common ให้ครบ 5 ตัว (ตอนนี้ ' + c.length + ')');
  if (mode === 'setup') { const u = q('u'), r = q('r'), l = q('l'); if (r.length !== 2) return msg('เลือกท่าเผ่า 2 ท่า'); if (!u.length || !l.length) return msg('เลือก Unique และ Leader skill'); G.skills = c.concat(u[0]); G.racial = r.map(Number); G.leader = l[0]; save(true); $('win').classList.add('hidden'); startGame(); }
  else { G.skills = c.concat(G.skills.filter((i) => UNIQUE[i])); closeWin(); }
}
const masterNear = () => G && G.where === 'map' && MASTERS.find((m) => Math.abs(m.x - G.x) <= 1 && Math.abs(m.y - G.y) <= 1);
let TST = null;
function masterWin(m) { // ปรมาจารย์สอนธาตุ: ต้องผ่านการทดสอบ (ไม่พึ่งธาตุ ทำซ้ำได้) · สอนได้ 1 ครั้งต่อเกม · ต้องมีช่องธาตุว่างและปลดล็อกแล้ว
  const known = elemKnown(G), cap = elemCap(G);
  const why = G.masters[m.el] ? 'ปรมาจารย์สอนคุณไปแล้ว (สอนได้ 1 ครั้งต่อเกม)' : known.includes(m.el) ? 'คุณมีธาตุนี้อยู่แล้ว' : known.length >= cap ? `ช่องธาตุเต็มหรือยังไม่ปลดล็อก (${known.length}/${cap}) — เดินเรื่องเควสหลักต่อ` : '';
  if (why) return openWin(`<h3>${m.n} (${m.el})</h3><p>${why}</p>`);
  const idx = [0, 1, 2, 3].sort(() => Math.random() - 0.5); TST = { m, idx, next: 0 }; testWin('"เรียงจากเบาไปหนัก — ธาตุไม่ได้สอนคนที่ใจร้อน"');
}
function testWin(note) {
  const { m, idx, next } = TST; openWin(`<h3>${m.n} (${m.el})</h3><p><i>${note}</i></p><p>การทดสอบ: คลิกเรียงจาก <b>เบาไปหนัก</b> (ถูกแล้ว ${next}/4) ล้มเหลวทำใหม่ได้ไม่จำกัด</p><div class="row">${idx.map((i) => `<button onclick="testClick(${i})" ${i < next ? 'disabled' : ''}>${TEST[m.el][i]}</button>`).join('')}</div>`);
}
function testClick(i) {
  if (i === TST.next) { TST.next++; if (TST.next === 4) { G.elems.push(TST.m.el); G.masters[TST.m.el] = 1; log(`ผ่านการทดสอบ! ได้เรียนธาตุ ${TST.m.el} (ถาวร)`); save(true); return skillWin('edit'); } return testWin('ถูกต้อง ต่อไป...'); }
  TST.next = 0; TST.idx.sort(() => Math.random() - 0.5); testWin('ผิดลำดับ... เริ่มใหม่ได้');
}

/* ============ 14) การต่อสู้ + สกิล (Phase 2) ============ */
function startBattle() {
  const pool = MONS.filter((m) => m[1] <= G.lv + 3), m = pool[Math.floor(Math.random() * pool.length)], n = isNight() ? 1.1 : 1; // กลางคืนศัตรูดุขึ้น
  battle = { name: m[0], lv: m[1], hp: Math.round(m[2] * n), max: Math.round(m[2] * n), atk: m[3] * n, def: m[4], spd: m[5], el: m[6], b: { def: [1, 0], atk: [1, 0], foeAtk: [1, 0], noheal: 0, noatk: 0, evade: 0, mpPen: 0 } };
  $('blog').innerHTML = ''; $('battle').classList.remove('hidden'); log(`พบ ${m[0]}!`, 'blog'); bRender();
}
const SKI = (id) => COMMON[id] || UNIQUE[id];
const usable = (h, k) => k.role === undefined || k.role === 'Any' || k.role === h.role; // สกิลที่ไม่ตรง Role ถูกปิดใช้ (ไม่ถูกลบ)
const mpc = (k) => (k.mp ? mpCost(G, k.pw || 0.5, 1) * (battle && battle.b.mpPen > 0 ? 2 : 1) : 0);
function bRender(menu) {
  hudHtml(); const s = stats(G), b = battle.b, blocked = b.noatk > 0;
  $('foe').innerHTML = `${battle.name} Lv${battle.lv} · ธาตุ ${battle.el}<br>HP ${Math.max(0, Math.round(battle.hp))}/${battle.max}`;
  $('me').innerHTML = `${G.name} Lv${G.lv}<br>HP ${Math.round(G.hp)}/${s.hp} · MP ${Math.round(G.mp)}/${s.mp}` + (b.def[1] > 0 ? ` · DEF ×${b.def[0]}` : '') + (b.atk[1] > 0 ? ` · ATK ×${b.atk[0]}` : '') + (b.evade > 0 ? ' · หลบได้' : '') + (blocked ? ' · โจมตีไม่ได้' : '');
  const m = $('bmenu'); m.innerHTML = ''; const add = (t, f, dis) => { const x = document.createElement('button'); x.textContent = t; x.onclick = safe(f); x.disabled = !!dis; m.appendChild(x); };
  const atk = (k) => blocked && (k.t === 'P' || k.t === 'M');
  if (menu === 'skill') { G.skills.forEach((id) => { const k = SKI(id), c = mpc(k), ok = usable(G, k); add(`${k.n}${c ? ' (MP ' + c + ')' : ''}${ok ? '' : ' ✗Role'}`, () => useSk(k), !ok || G.mp < c || atk(k)); }); add('◀ กลับ', () => bRender()); return; }
  if (menu === 'race') { const A = arts(G.race); G.racial.forEach((i) => { const k = A[i], c = mpc(k); add(`${k.n} (MP ${c})`, () => useSk(k), G.mp < c || atk(k)); }); add('◀ กลับ', () => bRender()); return; }
  add('โจมตี', () => useSk({ n: 'โจมตี', t: 'P', pw: 1, el: 'Neutral', mp: 0 }), blocked); add('สกิล ▸', () => bRender('skill')); add('ท่าเผ่า ▸', () => bRender('race')); add('ไอเทม ▸', () => bagWin('battle')); add('หนี', escape);
}
function useSk(k) { // สกิลทุกชนิด: P กายภาพ · M เวท · H ฟื้น · B เสริม · fx = ผลและข้อแลก (ชีต UniqueSkills/SkillTiers)
  const b = battle.b, s = stats(G), fx = k.fx || {}, c = mpc(k);
  if (fx.low && G.hp > s.hp * 0.4) return log('ใช้ได้เมื่อ HP ≤ 40% เท่านั้น', 'blog');
  G.mp -= c; if (b.mpPen > 0 && k.mp) b.mpPen--;
  if (k.t === 'H') { if (b.noheal > 0) log('ถูกห้ามฟื้น HP', 'blog'); else { const h = Math.round(s.hp * (k.heal || 0.2)); G.hp = Math.min(s.hp, G.hp + h); log(`${k.n}: ฟื้น ${h} HP`, 'blog'); } }
  else if (k.t === 'P' || k.t === 'M') {
    if (fx.chance && Math.random() > fx.chance) { log(`${k.n}: พลาด! (เสี่ยงไม่สำเร็จ)`, 'blog'); if (fx.failMp) G.mp = Math.max(0, G.mp - c); }
    else if (!fx.crit && Math.random() > hitChance(s.hit, battle.lv + CFG.monEva)) log('โจมตีพลาด', 'blog');
    else {
      const el0 = k.el || 'Neutral', wEl = G.equip.weapon && G.equip.weapon.el, el = el0 === 'Neutral' && k.t === 'P' && wEl ? wEl : el0, crit = fx.crit || Math.random() < s.crit;
      const e = el === 'Neutral' ? 1 : 1 + (elemRaw(el, battle.el) - 1) * soft(G.lv), d = dmg((k.t === 'M' ? s.matk * 2 : s.atk) * b.atk[0], k.pw, e, crit ? CFG.critMult : 1, battle.def); // MATK×2 ชดเชยฐาน 50% (ชั่วคราว)
      battle.hp -= d; log(`${k.n !== 'โจมตี' ? k.n + ': ' : ''}${crit ? '<span class="crit">Crit!</span> ' : ''}${d} ดาเมจ` + (e > 1 ? ' (ธาตุได้เปรียบ)' : e < 1 ? ' (ธาตุเสียเปรียบ)' : ''), 'blog'); if (fx.oneHp && battle.hp > 0) G.hp = 1;
    }
  } else log(`ใช้ ${k.n}`, 'blog');
  if (fx.hpCost) G.hp = Math.max(1, G.hp - s.hp * fx.hpCost); if (fx.recoil) G.hp = Math.max(1, G.hp - s.hp * fx.recoil);   // ข้อแลก
  if (fx.def) b.def = fx.def.slice(); if (fx.selfDef) b.def = fx.selfDef.slice(); if (fx.atk) b.atk = fx.atk.slice(); if (fx.foeAtk) b.foeAtk = fx.foeAtk.slice();
  ['noheal', 'noatk', 'evade', 'mpPen'].forEach((q) => { if (fx[q]) b[q] = fx[q]; });
  if (battle.hp <= 0) return battleWin();
  if (fx.extra) { log('คุณได้ลงมืออีกครั้ง!', 'blog'); return bRender(); }
  monsterTurn();
}
function monsterTurn() {
  if (battle.hp <= 0) return battleWin(); const b = battle.b, s = stats(G);
  if (b.evade > 0) { b.evade--; log('คุณหลบการโจมตีได้', 'blog'); }
  else if (Math.random() < hitChance(battle.lv + CFG.monHit, s.eva)) { const crit = Math.random() < CFG.critRate, d = dmg(battle.atk * b.foeAtk[0], 1, elemVsHero(battle.el, G), crit ? CFG.critMult : 1, s.def * b.def[0]); G.hp -= d; log(`${battle.name} โจมตี ${d} ดาเมจ` + (crit ? ' (Crit)' : ''), 'blog'); }
  else log(`<span class="miss">${battle.name} โจมตีพลาด</span>`, 'blog');
  ['def', 'atk', 'foeAtk'].forEach((q) => { if (b[q][1] > 0 && --b[q][1] === 0) b[q][0] = 1; }); if (b.noheal > 0) b.noheal--; if (b.noatk > 0) b.noatk--;
  if (G.hp <= 0) return lose(); bRender();
}
function escape() { const p = Math.min(CFG.escMax, Math.max(CFG.escMin, CFG.escBase + CFG.escSpd * (stats(G).spd - battle.spd))); if (Math.random() < p) { log('หนีสำเร็จ'); endBattle(); } else { log('หนีไม่พ้น!', 'blog'); monsterTurn(); } }
function battleWin() {
  let exp = 5 + battle.lv * 6; if (G.lv <= CFG.earlyUntil) exp *= 1 + CFG.earlyExp; if (G.race === 'Human' && battle.lv > G.lv) exp *= 1 + CFG.humanExp; exp = Math.round(exp); // EXP ชั่วคราว
  ['weapon'].forEach((k) => G.equip[k] && (G.equip[k].dur = Math.max(0, G.equip[k].dur - 2))); ['armor', 'helmet', 'boots'].forEach((k) => G.equip[k] && (G.equip[k].dur = Math.max(0, G.equip[k].dur - 1))); // อุปกรณ์สึก (ซ่อมที่ SMITH)
  gainExp(exp); G.gold += CFG.killGold; log(`ชนะ! +${exp} EXP, +${CFG.killGold} G`); questKill(battle.name);
  const loot = []; if (Math.random() < CFG.junkChance) loot.push({ k: 'junk', v: JUNK[Math.floor(Math.random() * JUNK.length)] }); if (Math.random() < CFG.potionDrop) loot.push({ k: 'potion' });
  battle = null; $('battle').classList.add('hidden'); drawMap(); loot.length ? lootWin(loot) : save(true);
}
function lootWin(loot) { // ของดรอป: เลือกเก็บหรือทิ้งเอง (ไม่ขายอัตโนมัติ) ถ้าเต็มให้เปิดกระเป๋าทิ้งของก่อน
  const nm = (i) => (i.k === 'junk' ? `ของขยะ (ขาย ${i.v} G)` : 'โพชั่น'), w = (i) => (i.k === 'junk' ? CFG.wJunk : CFG.wPotion);
  openWin(`<h3>ของที่ดรอป</h3><table>${loot.map((it, n) => `<tr><td>${nm(it)}</td><td><button onclick="take(${n})" ${canAdd(w(it)) ? '' : 'disabled'}>เก็บ</button> <button onclick="leave(${n})">ทิ้ง</button></td></tr>`).join('')}</table>` +
      (loot.some((it) => !canAdd(w(it))) ? '<p class="dim">กระเป๋าเต็ม — ' : '<p class="dim">') + '<button onclick="bagWin(\'map\')">เปิดกระเป๋า (ทิ้งของ)</button></p>');
  window._loot = loot;
}
function take(n) { const it = window._loot[n]; if (it.k === 'junk') G.junk.push(it.v); else G.inv.potion++; leave(n); }
function leave(n) { window._loot.splice(n, 1); if (window._loot.length) lootWin(window._loot); else { closeWin(); save(true); } }
function lose() { // แพ้: เสียของที่พกมาบางส่วน (ขยะครึ่งหนึ่ง) กลับเมือง (จุดเซฟ) — ชีต SavePoint/Expedition
  const s = stats(G); G.hp = s.hp * 0.5; G.junk = G.junk.slice(0, Math.floor(G.junk.length / 2)); G.where = 'town'; battle = null; $('battle').classList.add('hidden'); log('คุณแพ้... เสียของบางส่วนและกลับเมือง'); townMenu(); save(true);
}
function endBattle() { battle = null; $('battle').classList.add('hidden'); drawMap(); save(true); }

/* ============ 15) ผูกปุ่ม + ลูปเวลา ============ */
$('c-ok').onclick = safe(() => { G = newHero($('c-name').value || 'Hero', $('c-race').value, $('c-role').value); skillWin('setup'); });
$('c-back').onclick = () => show('title');
$('btn-import').onclick = () => { const t = prompt('วางข้อความเซฟ'); if (t) { try { G = JSON.parse(atob(t)); save(true); startGame(); } catch (e) { alert('ข้อความเซฟไม่ถูกต้อง'); } } };
$('b-save').onclick = () => save(); $('b-export').onclick = () => prompt('คัดลอกข้อความนี้เก็บไว้', btoa(JSON.stringify(G)));
$('b-bag').onclick = safe(() => bagWin('map')); $('b-status').onclick = safe(() => statusWin()); $('b-camp').onclick = safe(() => campBtn()); $('b-skill').onclick = safe(() => { if (!battle) skillWin('edit'); }); $('b-master').onclick = safe(() => { const m = masterNear(); if (m) masterWin(m); });
$('b-menu').onclick = () => { save(true); G = null; renderSlots(); show('title'); };
document.querySelectorAll('#pad button').forEach((b) => (b.onclick = () => { const d = b.dataset.d; move(d === 'left' ? -1 : d === 'right' ? 1 : 0, d === 'up' ? -1 : d === 'down' ? 1 : 0); }));
document.addEventListener('keydown', (e) => { const k = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }[e.key]; if (k && G && !$('game').classList.contains('hidden')) { e.preventDefault(); move(...k); } });
let _l1, _l2;
function loops() { // วินาทีละครั้ง: ฟื้นตามเวลา (+ regen buff ของแคมป์) · ผู้คนใกล้ตัวเปลี่ยนข้อความตาม npcMs · เซฟอัตโนมัติ
  clearInterval(_l1); clearInterval(_l2);
  _l1 = setInterval(() => { if (!G || battle) return; regen(G, 1000); if (G.regenBuff) { if (Date.now() > G.regenBuff.until) G.regenBuff = null; else { const s = stats(G); G.hp = Math.min(s.hp, G.hp + G.regenBuff.hp / (CFG.campRegenMs / 1000)); G.mp = Math.min(s.mp, G.mp + G.regenBuff.mp / (CFG.campRegenMs / 1000)); } } hudHtml(); }, 1000);
  _l2 = setInterval(() => { if (G) { panels(); save(true); } }, CFG.npcMs);
}
/* กล่องรายละเอียด: วางเมาส์ (เดสก์ท็อป) หรือคลิก/แตะ (มือถือ) ที่ข้อความที่มี data-tip */
const TIPBOX = document.createElement('div'); TIPBOX.id = 'tip'; document.body.appendChild(TIPBOX);
const showTip = (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { TIPBOX.style.display = 'none'; return; } TIPBOX.innerHTML = t.dataset.tip; TIPBOX.style.display = 'block'; TIPBOX.style.left = Math.min(window.innerWidth - 260, (e.clientX || 0) + 12) + 'px'; TIPBOX.style.top = (e.clientY || 0) + 14 + 'px'; };
document.addEventListener('mouseover', showTip); document.addEventListener('click', showTip); document.addEventListener('mouseout', (e) => { if (e.target.closest && e.target.closest('[data-tip]')) TIPBOX.style.display = 'none'; });
renderSlots();

// Hand-curated ROB RUN reference data. Sources: robrunwikijp.com (game build 4055, 2026-11-27),
// robrunhelper.tips (build 0.7, Dec 2026), robrunwiki.com (reviewed 2026-12-13).
window.RR = window.RR || {};

RR.meta = { build: "4055", asOf: "Dec 2026" };

// ---------- Grand heists ----------
RR.heists = [
  {
    id: "bank", name: "Gold Vault Heist", where: "Looty Bay Bank (Downtown)",
    payout: "Up to 63 gold bars ($52k each, $3.28M) + 5 cash bags (~$300k) + 3 safes + 12 deposit boxes",
    needs: ["Drill", "ID Card (Looty Bay Bank)"],
    crew: "12+ players must be in the city room or the Drill can't be placed",
    alert: "Whole city is told the moment the drill is placed",
    bag: "40–55 cells. More than the biggest bag (54): split the take or use a car trunk",
    steps: [
      "Get the Drill and the ID Card from barter at Lenny's Motel (see Barter).",
      "Kill every camera: the bank has no electrical panel. 2 metal detectors at the entrance.",
      "Place the Drill on the vault door (5 s). The door gives after 60 s and opens 6 s later.",
      "Take the cash piles, 5 cash bags, 3 safes (Mini Drill 120 s each) and 12 deposit boxes (~1.5 s each). Deposit boxes also fill Deposit Box Keys.",
      "Open the grille with the ID Card (3 s). Gold room: 7 piles, up to 63 bars. This triggers the 'gold vault breached' announcement.",
      "Leave with a second route planned: cops can close the bridges.",
    ],
    police: "Cops can confiscate a placed drill in 4 s ($3,500 reward) and close an opened vault door in 7 s ($5,000).",
    reward: "First success: 'Gold Digger' achievement, car skin",
  },
  {
    id: "armory", name: "Police Arsenal Break-in", where: "Police Station (middle island)",
    payout: "3 × Weapon Parts Box ($120k each as cargo) + Gas/Frag/Flash/Smoke grenade crates, weapon parts, bricks, cash piles",
    needs: ["ID Card (Police Station)"],
    crew: "No player minimum. It's inside the police HQ, so bring a crew.",
    alert: "Announced once the armory grille is opened",
    bag: "21–24 cells. A Sports Bag (Uncommon) is enough. Weapon Parts Boxes are cargo and go in the trunk",
    steps: [
      "Trade 20 Evidence for the armory ID Card at Lenny's.",
      "No electrical panel here: shoot all 4 cameras.",
      "Use the ID Card on the armory grille (lower floor, 3 s).",
      "Grab Gas Grenades first ($120k per crate of 8, and gas ignores armour), then Frag crates (~$54k).",
      "Carry the 3 Weapon Parts Boxes to the car. Don't draw a weapon while carrying cargo or you drop it.",
    ],
    police: "You're robbing the police station. Expect on-duty cops to respawn right next to you.",
    reward: "First success: 'Disarmed and Dangerous' achievement, weapon skin",
  },
  {
    id: "car", name: "Showroom Car Theft", where: "Grand Hotel",
    payout: "Buletti Soltempra (list $10M, base sale $4M)",
    needs: ["Jammer"],
    crew: "Any. The whole city hears it, so plan cover",
    alert: "Whole city: 'is being stolen'",
    bag: "No cells: you drive the car out",
    steps: [
      "Get a Jammer. Very rare drop with no shop or barter source; check safes and containers.",
      "Use the Jammer on the display stand (3 s).",
      "Hold the area for 45 s while it unlocks.",
      "Take the car (2 s) and drive out of the city.",
    ],
    police: "While it's unlocking, a cop can reset it in 3 s ($5,000 reward).",
    reward: "First success: 'Gone in 60 Seconds' achievement, car skin",
  },
  {
    id: "egg", name: "Museum Exhibit Theft", where: "Art Gallery",
    payout: "BIG EGG #53, $550,000 base sale (2×2 cells)",
    needs: ["Glass Cutter"],
    crew: "Solo-able in stealth",
    alert: "Announced on the theft attempt",
    bag: "13–14 cells for the whole gallery. No bag needed",
    steps: [
      "Fill 3 Code Tablets (crack 4 safes each) and trade them for a Glass Cutter. The cutter is used up.",
      "No electrical panel here: break all 4 cameras, masking up out of their view.",
      "Use the Glass Cutter on the case (3 s), then hold for 25 s.",
      "Take the egg (2 s). Gold Keycard opens the lower-floor vault if you have it.",
      "Pro tip: wait for the end-of-round timer and go with under a minute left.",
    ],
    police: "While it's unlocking, a cop can reset it in 3 s ($5,000 reward).",
    reward: "First success: 'Hands Off' achievement, keychain",
  },
];

// ---------- Crafting / barter chain (Lenny's Motel, Suspicious Door) ----------
RR.barter = [
  { get: "Drill", give: ["1 × Action Camera (full)", "2 × USB Hacking Tool (full)", "$50,000 cash"], list: 82000, forfeit: 550000, note: "Only source of the Drill. Bank vault." },
  { get: "Glass Cutter", give: ["3 × Code Tablet (full)"], list: 50000, forfeit: 225000, note: "Consumed on the Art Gallery case." },
  { get: "ID Card (Police Station)", give: ["20 × Evidence"], list: 72000, forfeit: 80000, note: "Opens the police armory." },
  { get: "ID Card (Looty Bay Bank)", give: ["1 × Deposit Box Keys (full)"], list: 82000, forfeit: 20000, note: "Opens the bank gold room. Cheapest trade in the game." },
  { get: "Decoder (Epic)", give: ["3 × Decoder (Uncommon)", "$10,000 cash"], list: 12500, forfeit: 13000, note: "Base raiding: −3 security." },
  { get: "Decoder (Epic)", give: ["1 × Action Camera (full)"], list: 12500, forfeit: 100000, note: "Bad value: the camera sells for far more." },
  { get: "Lieutenant's Badge", give: ["15 × Sergeant's Badge"], list: 40000, forfeit: 12000, note: "Police loadout tier." },
  { get: "Electronic Fuse (Legendary)", give: ["1 × Electronic Fuse (Epic)", "$250,000 cash"], list: 250000, forfeit: 290000, note: "Base defence." },
];

// ---------- Fill-up items ----------
RR.fill = [
  { name: "Action Camera", fill: "Commit crimes at the Notoriety level the camera asks for: 40 / 70 / 100 points by tier. ~1 pt per cabinet/drawer, 5 per drilled safe, 10 per bank safe.", use: "Drill (1 full), Epic Decoder", research: "$5k research + $15k each", full: "$50k / $100k / $200k (Uncommon / Epic / Legendary)" },
  { name: "Code Tablet", fill: "Crack 4 safes.", use: "Glass Cutter (3 full)", research: "$25k research", full: "$75k (Epic)" },
  { name: "USB Hacking Tool", fill: "Hack Secured Computers in locked rooms, 1–2 pts each, 5 to fill. 17 hackable computers in the city.", use: "Drill (2 full)", research: "$50k research", full: "$200k (Legendary)" },
  { name: "Deposit Box Keys", fill: "Crack deposit boxes inside the bank vault (12 of them), 60 pts to fill.", use: "Bank gold room ID Card (1 full)", research: "$100k research", full: "$20k. Trade it, don't sell it" },
  { name: "Cargo Sheet", fill: "1 pt per Smuggler delivery. 5 / 12 / 36 to fill.", use: "Sell only", research: "—", full: "$60k / $80k / $300k" },
  { name: "Evidence", fill: "Collected while playing; stacks to 10 (2×1).", use: "Police armory ID Card (20)", research: "—", full: "$4k each" },
];

// ---------- Buildings (Looty Bay) ----------
// n = loot nodes, keys = keyed locks, safes = drillable / keyed safes, value = loot-node value range at base price
RR.buildings = [
  { name: "Looty Bay Bank", tier: "Grand", loot: "Gold Bar ×7 piles, big cash piles (10k/pull), 5 money bags", keys: ["ID Card (Looty Bay Bank)"], safes: "3 safes (Mini Drill 120 s), 12 deposit boxes", cams: 4, panel: false, value: "$3.6M–$4.0M", notes: "Vault needs the Drill and 12+ players. Respawn 4 min. 2 metal detectors." },
  { name: "Police Station", tier: "Grand", loot: "Cash piles, Bricks, Powder, Gas/Frag/Flash/Smoke grenades, Weapon Parts", keys: ["Keycard (Police Station)", "ID Card (Police Station)"], safes: "3 safes (Mini Drill 60 s)", cams: 4, panel: false, value: "$505k–$595k", notes: "Armory = 3 Weapon Parts Boxes. Cops spawn here." },
  { name: "Grand Hotel", tier: "Grand", loot: "Costume Jewelry ×22, Alcohol, cash registers, cash pile, Powder ×3", keys: ["Keycard (Grand Hotel)"], safes: "2 safes (Mini Drill 60 s)", cams: 5, panel: false, value: "$52k–$108k", notes: "Exhibition car (Jammer). Gold Keycard opens the secret storeroom on the lower floor." },
  { name: "Art Gallery", tier: "Grand", loot: "Cheap Antiques ×23, Bricks, BIG EGG #53, Fragile Figurines", keys: ["Keycard (Art Gallery)"], safes: "2 safes (Mini Drill 60 s)", cams: 4, panel: false, value: "$8.9k–$12.3k (+ egg $550k)", notes: "Egg needs the Glass Cutter. Keycard opens the lower-floor vault. 57 random item spots." },
  { name: "Strip Club", tier: "High", loot: "Cash pile (10k/pull), Powder ×5 + 4 loose, Alcohol, loose cash ×5, DP-9 Mk2", keys: ["Room Key (Strip Club)", "Safe Key (Strip Club)"], safes: "2 safes (Mini Drill 60 s) + keyed safe", cams: 3, panel: true, value: "$62k–$105k", notes: "Richest ordinary building. Gold VIP room on the lower floor." },
  { name: "Cottage (house9)", tier: "High", loot: "Cash pile (10k/pull), Bricks ×6, Car Parts, Powder ×2", keys: ["Keycard (Cottage (house9))"], safes: "2 safes (Mini Drill 60 s)", cams: 2, panel: true, value: "$51k–$91k", notes: "Loraine Hills. Gold keycard room on the lower floor." },
  { name: "Gas Station", tier: "High", loot: "Car Parts ×10, Alcohol ×5, cash pile, Bricks", keys: ["Room Key (Gas Station, right hidden room)", "Room Key (Gas Station, left hidden room)", "Safe Key (Gas Station)"], safes: "3 safes (Mini Drill 60 s) + keyed safe", cams: 1, panel: true, value: "$46k–$91k", notes: "Downtown. 2 hidden rooms on the lower floor. Reagent canisters in the garage. Park in the garage and shut the doors." },
  { name: "Jewelry Store: West", tier: "Mid", loot: "Costume Jewelry ×8, cash register", keys: [], safes: "—", cams: 4, panel: true, value: "$4.5k–$10.8k", notes: "Under 15 s from the exit bridge. Jewel cases drop green keys. 1 metal detector." },
  { name: "Jewelry Store: East", tier: "Mid", loot: "Costume Jewelry ×8, cash register", keys: [], safes: "—", cams: 4, panel: true, value: "$4.5k–$10.8k", notes: "Jewel cases drop green keys. 1 metal detector." },
  { name: "Pharmacy: West", tier: "Mid", loot: "Medications ×8, cash register", keys: ["Room Key (Pharmacy: West)", "Safe Key (Pharmacy: West)"], safes: "1 drill safe + keyed safe", cams: 1, panel: true, value: "$2.1k–$6k", notes: "Bushes spawn in the back room by the right-hand rack." },
  { name: "Pharmacy: East", tier: "Mid", loot: "Medications ×8, cash register", keys: ["Room Key (Pharmacy: East)", "Safe Key (Pharmacy: East)"], safes: "1 drill safe + keyed safe", cams: 1, panel: true, value: "$2.1k–$6k", notes: "Bushes spawn in the back room." },
  { name: "Gun Shop: West", tier: "Mid", loot: "Weapon Parts ×5, cash register", keys: ["Room Key (Gun Shop: West)"], safes: "2 safes (Mini Drill 60 s)", cams: 1, panel: false, value: "$1.7k–$5.1k", notes: "No panel. 2 metal detectors. Cleared fast at the start of a city." },
  { name: "Gun Shop: East", tier: "Mid", loot: "Weapon Parts ×5, cash register", keys: ["Room Key (Gun Shop: East)"], safes: "2 safes (Mini Drill 60 s)", cams: 1, panel: false, value: "$1.7k–$5.1k", notes: "No panel. 2 metal detectors." },
  { name: "Equipment Store: West", tier: "Mid", loot: "Carabiner Sets ×7, cash register", keys: ["Room Key (Equipment Store: West)"], safes: "2 safes (Mini Drill 60 s)", cams: 1, panel: true, value: "$2k–$5.7k", notes: "Sells Lockpicks ($297, citizens only)." },
  { name: "Equipment Store: East", tier: "Mid", loot: "Carabiner Sets ×7, cash register", keys: ["Room Key (Equipment Store: East)"], safes: "2 safes (Mini Drill 60 s)", cams: 1, panel: true, value: "$2k–$5.7k", notes: "" },
  { name: "Convenience Store: West", tier: "Low", loot: "Alcohol ×6, cash register", keys: ["Room Key (Convenience Store: West)", "Safe Key (Convenience Store: West)"], safes: "1 drill safe + keyed safe", cams: 1, panel: true, value: "$1.8k–$5.4k", notes: "" },
  { name: "Convenience Store: Bridge", tier: "Low", loot: "Alcohol ×6, cash register", keys: ["Room Key (Convenience Store: Bridge)", "Safe Key (Convenience Store: Bridge)"], safes: "1 drill safe + keyed safe", cams: 1, panel: true, value: "$1.8k–$5.4k", notes: "" },
  { name: "Convenience Store: East", tier: "Low", loot: "Alcohol ×5, cash register", keys: ["Safe Key (Convenience Store: East)"], safes: "keyed safe", cams: 0, panel: true, value: "$1.7k–$5.1k", notes: "No cameras." },
  { name: "Electronics Store: West", tier: "Low", loot: "Electronics ×4, cash register", keys: ["Safe Key (Electronics Store: West)"], safes: "keyed safe", cams: 1, panel: true, value: "$1.5k–$4.8k", notes: "Downtown. Reagents in the back room." },
  { name: "Electronics Store: East", tier: "Low", loot: "Electronics ×4, cash register", keys: [], safes: "—", cams: 2, panel: true, value: "$1.5k–$4.8k", notes: "" },
  { name: "Reef Hotel", tier: "Low", loot: "Alcohol, cash register", keys: ["Room Key (Reef Hotel)", "Safe Key (Reef Hotel)"], safes: "2 drill safes + keyed safe", cams: 2, panel: true, value: "$1k–$3.9k", notes: "South-west hotel: check for bushes in corners and on tables." },
  { name: "Seasons Hotel", tier: "Low", loot: "Alcohol, cash register", keys: ["Safe Key (Seasons Hotel)"], safes: "keyed safe", cams: 1, panel: true, value: "$1k–$3.9k", notes: "South-west hotel: check for bushes." },
  { name: "Ocean Breeze Café", tier: "Low", loot: "Alcohol ×5, 2 cash registers", keys: ["Safe Key (Ocean Breeze Café)"], safes: "keyed safe", cams: 0, panel: true, value: "$2.6k–$8.7k", notes: "No cameras." },
  { name: "Rusty Burgers Café", tier: "Low", loot: "Alcohol ×3, 2 cash registers", keys: ["Safe Key (Rusty Burgers Café)"], safes: "keyed safe", cams: 1, panel: true, value: "$2.3k–$8.1k", notes: "" },
  { name: "Cottage (house5)", tier: "Low", loot: "Car Parts ×3, Painting", keys: ["Safe Key (Cottage (house5))"], safes: "keyed safe", cams: 4, panel: true, value: "$450–$900", notes: "Loraine Hills. Cabinets and rugs drop green keys." },
  { name: "Cottage (house6)", tier: "Low", loot: "Cheap Antiques ×3, Powder ×2", keys: ["Room Key (Cottage (house6))"], safes: "1 drill safe", cams: 1, panel: true, value: "$450–$900", notes: "Loraine Hills." },
  { name: "Cottage (house8)", tier: "Low", loot: "Car Parts ×2", keys: ["Safe Key (Cottage (house8))"], safes: "keyed safe", cams: 1, panel: true, value: "$300–$600", notes: "Loraine Hills." },
  { name: "Cottage (house10)", tier: "Low", loot: "Car Parts ×2, Painting ×2", keys: [], safes: "1 safe", cams: 0, panel: true, value: "$300–$600", notes: "Loraine Hills. No cameras." },
];

// ---------- Where to find things ----------
// Each entry: item, where, how, plus optional tag
RR.finds = [
  // city loot nodes
  { item: "Gold Bar", where: "Looty Bay Bank gold room (7 piles, up to 63 bars) + 1 loose", how: "Needs the Drill + bank ID Card", cat: "Loot" },
  { item: "Cash (big piles)", where: "Bank vault, Police Station, Strip Club, Grand Hotel, Gas Station, Cottage (house9)", how: "$10k per grab", cat: "Loot" },
  { item: "Cash (registers)", where: "Most shops, cafés and hotels", how: "Break the cash box last: the alarm goes off 7 s later", cat: "Loot" },
  { item: "Powder", where: "Strip Club, Grand Hotel, Police Station, Cottages (house6, house9)", how: "~$4k each, stacks to 3", cat: "Loot" },
  { item: "Costume Jewelry", where: "Grand Hotel ×22, Jewelry Store West ×8, Jewelry Store East ×8", how: "Jewel cases also drop green Safe Keys", cat: "Loot" },
  { item: "Brick", where: "Police Station ×7, Cottage (house9) ×6, Art Gallery ×3, Gas Station", how: "15 per stash", cat: "Loot" },
  { item: "Alcohol", where: "Convenience Stores, cafés, hotels, Strip Club, Gas Station", how: "Shelf loot, $50 each", cat: "Loot" },
  { item: "Cheap Antiques", where: "Art Gallery ×23, Cottage (house6) ×3", how: "Shelf loot", cat: "Loot" },
  { item: "Car Parts", where: "Gas Station ×10, Cottages (house5, 8, 9, 10)", how: "Shelf loot", cat: "Loot" },
  { item: "Electronics", where: "Electronics Store West ×4, East ×4", how: "Shelf loot", cat: "Loot" },
  { item: "Carabiner Set", where: "Equipment Store West ×7, East ×7", how: "Shelf loot", cat: "Loot" },
  { item: "Medications", where: "Pharmacy West ×8, East ×8", how: "Shelf loot", cat: "Loot" },
  { item: "Weapon Parts", where: "Gun Shop West ×5, East ×5, Police Station ×3", how: "Shelf loot", cat: "Loot" },
  { item: "Painting (Common)", where: "Cottages (house5, house10), Strip Club", how: "Loose valuable", cat: "Loot" },
  { item: "Grenades (Gas / Frag / Flash / Smoke)", where: "Police Station", how: "Gas crate ~$121k, Frag ~$54k", cat: "Loot" },
  { item: "Trash", where: "53 dumpsters around the city", how: "Search each up to 9 times", cat: "Loot" },
  // exotics
  { item: "BIG EGG #53", where: "Art Gallery display case", how: "Glass Cutter. Also rolls from jewellery displays", cat: "Exotic" },
  { item: "WISH Ring / Diamond in Case", where: "Jewellery displays", how: "Random roll", cat: "Exotic" },
  { item: "Golden Disc / Harley Wanger Card / Shade Collectible Knife", where: "Art and antiques spots", how: "Random roll", cat: "Exotic" },
  { item: "Portable EW System", where: "Gear spots", how: "Random roll", cat: "Exotic" },
  { item: "MSR PRO Laptop", where: "Electronics spots", how: "Random roll", cat: "Exotic" },
  { item: "King's Reserve Bottle", where: "Alcohol and cigar spots", how: "Random roll", cat: "Exotic" },
  { item: "Microscope", where: "Medicine spots", how: "Random roll", cat: "Exotic" },
  { item: "Plush Car Charm", where: "Car parts spots", how: "Random roll. 1 cell, $192k", cat: "Exotic" },
  { item: "LM 249 Mk2", where: "Police Station armory or a weapons spot", how: "Keep it to fight with", cat: "Exotic" },
  { item: "Yacht Key", where: "No known source", how: "Opens nothing. Sell for $2M", cat: "Exotic" },
  // keys
  { item: "Safe Keys (green)", where: "Cabinets, rugs, jewel cases, dead players", how: "Each marks one safe on your map. Best spots: Loraine Hills cottages and jewellery stores", cat: "Key" },
  { item: "Room Keys (purple)", where: "Safes and containers (≈ half of green-key safes, per players)", how: "Purple rooms hold drill safes, bushes and cargo", cat: "Key" },
  { item: "Keycards (gold)", where: "Purple key rooms and containers", how: "Gallery, hotel, police and house9 vault rooms", cat: "Key" },
  { item: "ID Card (Looty Bay Bank)", where: "Barter at Lenny's", how: "1 × Deposit Box Keys (full)", cat: "Key" },
  { item: "ID Card (Police Station)", where: "Barter at Lenny's", how: "20 × Evidence", cat: "Key" },
  // tools
  { item: "Lockpick", where: "Base Trade Laptop $99 ($5k research) / Equipment stores $297", how: "Quiet: never sets off the alarm. Stacks to 20", cat: "Tool" },
  { item: "Mini Drill", where: "Base Trade Laptop $18,000 (district tier 2+)", how: "For drillable safes only (60/90/120 s). Cops confiscate it in 4 s", cat: "Tool" },
  { item: "Drill", where: "Barter at Lenny's", how: "Action Camera (full) + 2 × USB (full) + $50k", cat: "Tool" },
  { item: "Glass Cutter", where: "Barter at Lenny's", how: "3 × Code Tablet (full)", cat: "Tool" },
  { item: "Jammer", where: "No shop or barter source", how: "Very rare container/safe drop", cat: "Tool" },
  { item: "Sports Bag", where: "Trade Laptop: Uncommon $5k, Epic $15k, Legendary $40k", how: "+2 / +4 / +6 rows (30 / 42 / 54 cells)", cat: "Tool" },
  { item: "Decoders", where: "Safes, barter (3 green + $10k → purple)", how: "For breaching player bases", cat: "Tool" },
  { item: "Police Radio", where: "Cops, free Season Pass, or research (needs 60 years jail time)", how: "Shows nearby police cars on your map", cat: "Tool" },
  // production
  { item: "Reagent canisters", where: "Gas Station garage (2 spots), Gas Station back room, Electronics Store back room, behind liquor store counters", how: "Lab input. Can be worth $200k+ after an hour in a lab", cat: "Production" },
  { item: "Bushes (plants)", where: "Pharmacy back rooms (right-hand rack), south-west hotels (corners/tables), houses, purple key rooms", how: "Cargo: rides in the trunk; drawing a weapon drops it", cat: "Production" },
  { item: "Valuable Cargo (event)", where: "1 of 14 city spots named in the city alert", how: "Steal it from a car trunk. ~$150k", cat: "Event" },
  { item: "ATM Tip-off (event)", where: "ATM named in the hacker tip", how: "Large cash batch, first come first served", cat: "Event" },
];

// ---------- Collections (pack at a Collection Table, sell the crate to the Smuggler) ----------
RR.collections = {
  top: { crate: 500000, sets: [
    ["Nightfall Collectible Knife", "SkyDragon Lighter", "DUCHEE Perfume"],
    ["High-precision Stove", "Joker's Choice Deck", "Refined Gunpowder Kit"],
    ["MASK Comic Book", "PENARAI Necklace", "Royal Motors Emblem"],
    ["Premium Car Compressor", "Tuver Phone", "Modern Tactical Binoculars"],
    ["CollectiToy x TA", "Premium Dashcam", "Eason McKinley Card"],
    ["Krystal Authority Bottle", "POLEX Watch", "Playgirl Condoms"],
    ["Beat Head Headphones", "Tactical Carabiner", "Drone Controller"],
    ["PD STATION Laptop", "Pit Bull Bobblehead", "PRIDE Ring"],
    ["Dental Loupes", "Synthetic Gun Grease", "Collectible Multitool"],
    ["OPALINE Magazine", "AMINA Earrings", "Cosmetic Ampule"],
  ]},
  mid: { crate: 150000, sets: [
    ["Deity Statue", "Car Perfume", "Racer Keychain"],
    ["Professional Gun Cleaning Kit", "Professional Gun Grease", "Ballistic Chronograph"],
    ["DIGITAL SOUL Comic Book", "LACROCAS Perfume", "Zipit Condoms"],
    ["Deity Statue", "Vial With Liquid", "Glucometer"],
    ["Cyber Collectible Knife", "Standard Gunpowder Kit", "Reinforced Carabiner"],
    ["CollectiToy #3 Figure", "Old Huba Cigars", "Mystic Card Chronicles Deck"],
    ["Steering Wheel", "Dashcam", "HUBRID Laptop"],
    ["Eclipse Bottle", "PENARAI Watch", "REFIER Necklace"],
    ["ZTX Console", "DS MAX Headphones", "MAFFI Ring"],
    ["4× Old Pocket Bottle", "Premium Multitool", "2× RedOlive Lighter"],
  ]},
  basic: { crate: 50000, sets: [
    ["10× Medications", "Vial With Supplements", "Vial With Vaccine", "Ophthalmoscope"],
    ["10× Medications", "Thermometer", "Vial With Illegal Drug", "Burex Condoms"],
    ["10× Electronics", "AIR-P Laptop", "G-FLOW Smartphone", "AIRHEADS Headphones"],
    ["10× Electronics", "Key-Ten-Do Console", "MS MIC Headphones", "D-MAX Smartphone"],
    ["10× Car Parts", "Spark Plugs", "Car Headlight", "DW-04"],
    ["10× Car Parts", "Cheap Car Stereo", "Affordable Dashcam", "Hanging Dice"],
    ["10× Alcohol", "Black Pirate Bottle", "Severka Bottle", "Happy Forester Bottle"],
    ["10× Alcohol", "Fine Wine Bottle", "Diamond Breeze Bottle", "Omega Bottle"],
    ["10× Carabiner Set", "Camping Stove", "Snap-Snap Lighter", "Steel Carabiner"],
    ["10× Carabiner Set", "Field Ration", "Laser Rangefinder", "Binoculars"],
    ["10× Weapon Parts", "Gun Cleaning Kit", "Gun Grease", "Basic Gunpowder Kit"],
    ["10× Weapon Parts", "Gyroscope", "Modern Compass", "Imperial Collectible Knife"],
    ["10× Costume Jewelry", "SUGI Earrings", "PEGIUET Watch", "CHIPARDI Necklace"],
    ["10× Costume Jewelry", "MAFFI Earrings", "ALON GIA Ring", "ALON GIA Necklace"],
  ]},
};

// ---------- Cargo (trunk, sold to the Smuggler) ----------
RR.cargo = [
  ["Expensive Safe (Exotic)", 200000, "Opens at home in 1 h"],
  ["Valuable Cargo (Legendary)", 150000, "Opens in 30 min"],
  ["Weapon Parts Box (Legendary)", 120000, "Police armory ×3"],
  ["Portable Safe (Legendary)", 100000, "Opens in 1 h"],
  ["Hard Crystals (Legendary)", 75000, "Lab output"],
  ["Closed Money Bag (Legendary)", 60000, "Opens in 30 min"],
  ["Perfect Powder Bag (Legendary)", 60000, "Opens in 30 min"],
  ["Hard Crystals (Epic)", 45000, "Lab output"],
  ["Rarity Cargo (Legendary)", 40000, "Opens in 30 min"],
  ["Sealed Crates: alcohol/electronics/equipment/meds/parts (Epic)", 40000, "Opens in 30 min"],
  ["Jewelry Box (Epic)", 40000, "Opens in 30 min"],
  ["Pure Powder Bag (Epic)", 40000, "Opens in 30 min"],
  ["Premium Cargo (Epic)", 35000, "Contraband workbench output"],
  ["Mature Bush (Uncommon)", 30000, "Sell as is"],
  ["Quality Reagents (Epic)", 30000, "Sell as is"],
  ["Hard Crystals (Uncommon)", 30000, "Lab output"],
  ["Closed Money Bag / Suitcases / Sealed Crate / Powder Bag (Uncommon)", 25000, "Opens in 30 min"],
  ["Growing Bush (Uncommon)", 20000, "Sell as is"],
  ["Quality Reagents (Uncommon)", 20000, "Sell as is"],
  ["Contraband Cargo (Uncommon)", 10000, "Opens in 30 min"],
];

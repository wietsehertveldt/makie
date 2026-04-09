# Minecraft Menu Configurator & DeluxeMenus YAML Generator
## by explorertje

## Status: COMPLEET ✅

Alle features uit de originele vraag zijn geïmplementeerd.

## Geïmplementeerde Menu's (9 standaard)

| Menu | Item | Functie |
|------|------|---------|
| profile | - | Hoofdmenu |
| ↳ slot 13 | PLAYER_HEAD | Speler info (naam, kingdom, rank, K/D, quests, speeltijd, gele kaart) |
| ↳ slot 21 | NETHERITE_SWORD | Enemy/Hostile Kingdoms lijst |
| ↳ slot 22 | COMPASS | Neutral Kingdoms lijst |
| ↳ slot 23 | SHIELD | Ally/Friends Kingdoms lijst |
| ↳ slot 30 | SPAWNER | → Competities menu |
| ↳ slot 31 | WILD_ARMOR_TRIM | → World Quests menu |
| ↳ slot 32 | SKULL_BANNER_PATTERN | → Season Pass menu |
| ↳ slot 39 | AMETHYST_CLUSTER | → Refinery menu |
| ↳ slot 40 | CHEST | → Loot menu |
| ↳ slot 41 | SPIRE_ARMOR_TRIM | → Chat Icons menu |
| competitions | - | PVP/Grinding/Other categorieën |
| world_quests | - | Quest tracking (roze=actief, groen=klaar) |
| season_pass | - | XP progressie, filled_map, skull, ender_chest |
| season_stats | - | 21 statistieken (uren, blokken, kills, etc) |
| season_rewards | - | Standard + Premium beloningen per level |
| refinery | - | 7 slots voor Raw Titanium verwerking |
| loot | - | Claim beloningen met paginering |
| chat_icons | - | Icons collectie |

## Competitie Systeem
- **Categorieën:** PVP (rood), Grinding (oranje), Other (groen)
- **PVP stats:** damage_dealt, arrows_hit, damage_absorbed, players_killed
- **Grinding stats:** ores_mined, fishing, enchanting, wood, mobs, etc
- **Features:** Leaderboard, countdown timer, min. score, beloningen per plek

## Season Pass Systeem
- XP progressie met levels
- Standard Pass (gratis) + Premium Pass (permissie)
- 21 statistieken tracking
- XP Boost toggle (2x XP)
- Beloningen claimen per level

## Editor Features
- ✅ Visuele 9x6 inventory grid
- ✅ Slot editor (materiaal, naam, lore, commands, permissies)
- ✅ **Bulk Slot Editor** (rijen, kolommen, rand, vullen, schaakbord)
- ✅ **Real-time preview** (wijzigingen direct zichtbaar)
- ✅ Menu selector (alle menu's bewerken)
- ✅ Copy/paste slots

## Templates (6 kant-en-klare)
- Shop Menu, Crates Menu, Warps Menu, Ranks Menu, Help Menu, Kits Menu

## Import/Export
- ✅ YAML Export (correcte DeluxeMenus syntax)
- ✅ YAML Import (bestaande configs importeren)
- ✅ Command syntax: `[player] dm open menu_naam %player%`

## Server Installatie
1. YAML Export → "Alle Menu's Exporteren"
2. Plaats in `/plugins/DeluxeMenus/gui_menus/`
3. `/dm reload`
4. `/dm open profile %player%`

**Vereist:** DeluxeMenus, PlaceholderAPI, KingdomsX, LuckPerms

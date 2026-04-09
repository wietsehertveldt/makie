# Minecraft Menu Configurator & DeluxeMenus YAML Generator

## Original Problem Statement
Build a Minecraft plugin menu system web configurator with:
- Profile menu (/profile) with player stats, kingdom relations, competitions, season pass, quests, loot, refinery, chat icons
- Competition system (PVP, Grinding categories)
- Season Pass with XP levels and rewards (standard/premium)
- World Quests system
- Loot claiming system
- Kingdom relations (Enemy, Neutral, Ally) with KingdomsX
- LuckPerms integration for permissions
- DeluxeMenus YAML export

## User Personas
1. **Server Admin** - Configures all menus, manages competitions, seasons
2. **Staff Member** - Starts competitions, gives yellow cards, manages quests
3. **Player** - Views profile, claims rewards, tracks progress

## Core Requirements (Static)
- Visual 9x6 Minecraft inventory grid previewer
- Full CRUD for players, kingdoms, competitions, seasons, quests
- DeluxeMenus compatible YAML export
- KingdomsX placeholder support
- LuckPerms permission integration

## What's Been Implemented (Jan 9, 2026)
### Backend (FastAPI + MongoDB)
- ✅ Player management with stats (kills, deaths, playtime, yellow card)
- ✅ Kingdom CRUD with relation types (enemy, neutral, ally)
- ✅ Competition system with categories, leaderboards, timers
- ✅ Season Pass with XP progression, levels, rewards (standard/premium)
- ✅ Quest management with player progress tracking
- ✅ Loot system with pagination
- ✅ Menu config storage and YAML export
- ✅ Default profile menu seeding

### Frontend (React + Tailwind + Shadcn)
- ✅ Dashboard with stats overview
- ✅ Profile Menu configurator with 9x6 inventory grid
- ✅ Slot editor for materials, names, lore, commands
- ✅ Competitions page with create/start/stop/delete
- ✅ Season Pass manager with XP boost toggle
- ✅ World Quests page
- ✅ Players page with yellow card toggle
- ✅ Kingdoms page with relation management
- ✅ YAML Export page with preview and download
- ✅ Dark theme with brutalist design

## Prioritized Backlog

### P0 (Critical) - DONE
- [x] Core menu visualization
- [x] YAML export
- [x] Competition system

### P1 (High Priority) - Future
- [ ] Refinery menu (Raw Titanium processing)
- [ ] Chat Icons menu
- [ ] Season statistics tracking (21 stat types)
- [ ] Competition rewards configuration UI
- [ ] Multiple menu pages support

### P2 (Medium Priority) - Future
- [ ] Real-time competition countdown in menu
- [ ] Season rewards claim UI per level
- [ ] Import existing DeluxeMenus YAML
- [ ] Bulk slot editing
- [ ] Menu templates

### P3 (Low Priority) - Future
- [ ] Player season statistics dashboard
- [ ] Competition history/archive
- [ ] Multi-language support (NL/EN)

## Next Tasks List
1. Add Refinery menu configuration
2. Add Chat Icons menu configuration  
3. Implement competition rewards detail editor
4. Add season statistics tracking UI
5. Add premium pass toggle per player

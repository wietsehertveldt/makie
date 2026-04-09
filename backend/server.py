from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import yaml

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Minecraft Menu Configurator API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Player Models
class PlayerStats(BaseModel):
    kills: int = 0
    deaths: int = 0
    completed_quests: int = 0
    total_quests: int = 0
    playtime_seconds: int = 0
    yellow_card: bool = False

class PlayerProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_name: str
    kingdom_name: Optional[str] = None
    kingdom_rank: str = "Burger"  # Koning, Hertog, Prins, etc.
    stats: PlayerStats = Field(default_factory=PlayerStats)
    chat_icons: List[str] = []
    premium_pass: bool = False
    season_xp: int = 0
    season_level: int = 1
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PlayerProfileCreate(BaseModel):
    player_name: str
    kingdom_name: Optional[str] = None
    kingdom_rank: str = "Burger"

class PlayerProfileUpdate(BaseModel):
    kingdom_name: Optional[str] = None
    kingdom_rank: Optional[str] = None
    stats: Optional[PlayerStats] = None
    yellow_card: Optional[bool] = None
    premium_pass: Optional[bool] = None
    chat_icons: Optional[List[str]] = None

# Kingdom Models
class KingdomRelation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    kingdom_from: str
    kingdom_to: str
    relation_type: str  # enemy, neutral, ally

class KingdomRelationCreate(BaseModel):
    kingdom_from: str
    kingdom_to: str
    relation_type: str

class Kingdom(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    owner: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class KingdomCreate(BaseModel):
    name: str
    owner: str

# Competition Models
class CompetitionReward(BaseModel):
    place: int  # 1, 2, 3, or 4-10
    items: List[str]

class Competition(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str  # pvp, grinding, other
    stat_type: str  # damage_dealt, arrows_hit, ores_mined, etc.
    min_score: int = 0
    active: bool = False
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    rewards: List[CompetitionReward] = []
    leaderboard: Dict[str, int] = {}  # player_name: score
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CompetitionCreate(BaseModel):
    name: str
    category: str
    stat_type: str
    min_score: int = 0
    duration_hours: int = 24
    rewards: List[CompetitionReward] = []

class CompetitionUpdate(BaseModel):
    name: Optional[str] = None
    min_score: Optional[int] = None
    rewards: Optional[List[CompetitionReward]] = None

# Season Pass Models
class SeasonReward(BaseModel):
    level: int
    standard_rewards: List[str]
    premium_rewards: List[str]

class Season(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str  # Lente, Zomer, Herfst, Winter
    active: bool = False
    xp_boost_active: bool = False
    start_date: datetime
    end_date: datetime
    rewards: List[SeasonReward] = []
    xp_per_level: int = 1000
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SeasonCreate(BaseModel):
    name: str
    start_date: datetime
    end_date: datetime
    xp_per_level: int = 1000
    rewards: List[SeasonReward] = []

class SeasonUpdate(BaseModel):
    active: Optional[bool] = None
    xp_boost_active: Optional[bool] = None
    rewards: Optional[List[SeasonReward]] = None

# Quest Models
class Quest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    active: bool = True
    rewards: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class QuestCreate(BaseModel):
    name: str
    description: str
    rewards: List[str] = []

class QuestProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_id: str
    quest_id: str
    started: bool = False
    completed: bool = False

# Loot Models
class LootItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_id: str
    item_name: str
    item_data: str
    source: str  # season, competition
    claimed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LootItemCreate(BaseModel):
    player_id: str
    item_name: str
    item_data: str
    source: str

# Refinery Models
class RefineryItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_id: str
    quality: str  # poor, average, good, excellent
    status: str  # processing, ready
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Chat Icon Models
class ChatIcon(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    icon_texture: str
    permission: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatIconCreate(BaseModel):
    name: str
    icon_texture: str
    permission: str

# Menu Configuration for YAML export
class MenuSlot(BaseModel):
    slot: int
    material: str
    display_name: str
    lore: List[str] = []
    commands: List[str] = []
    permission: Optional[str] = None

class MenuConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    menu_name: str
    title: str
    size: int = 54  # 6 rows * 9 = 54 slots
    slots: List[MenuSlot] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MenuConfigCreate(BaseModel):
    menu_name: str
    title: str
    slots: List[MenuSlot] = []

# ============ HELPER FUNCTIONS ============

def serialize_datetime(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    return obj

def serialize_doc(doc: dict) -> dict:
    result = {}
    for k, v in doc.items():
        if k == '_id':
            continue
        if isinstance(v, datetime):
            result[k] = v.isoformat()
        elif isinstance(v, dict):
            result[k] = serialize_doc(v)
        elif isinstance(v, list):
            result[k] = [serialize_doc(i) if isinstance(i, dict) else (i.isoformat() if isinstance(i, datetime) else i) for i in v]
        else:
            result[k] = v
    return result

# ============ STATUS ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "Minecraft Menu Configurator API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# ============ PLAYER ROUTES ============

@api_router.post("/players", response_model=PlayerProfile)
async def create_player(input: PlayerProfileCreate):
    player = PlayerProfile(**input.model_dump())
    doc = player.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.players.insert_one(doc)
    return player

@api_router.get("/players", response_model=List[PlayerProfile])
async def get_players():
    players = await db.players.find({}, {"_id": 0}).to_list(1000)
    return players

@api_router.get("/players/{player_id}")
async def get_player(player_id: str):
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return player

@api_router.get("/players/name/{player_name}")
async def get_player_by_name(player_name: str):
    player = await db.players.find_one({"player_name": player_name}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return player

@api_router.put("/players/{player_id}")
async def update_player(player_id: str, input: PlayerProfileUpdate):
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if 'stats' in update_data and update_data['stats']:
        update_data['stats'] = update_data['stats'].model_dump() if hasattr(update_data['stats'], 'model_dump') else update_data['stats']
    if update_data:
        await db.players.update_one({"id": player_id}, {"$set": update_data})
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    return player

@api_router.put("/players/{player_id}/yellow-card")
async def toggle_yellow_card(player_id: str, yellow_card: bool):
    await db.players.update_one({"id": player_id}, {"$set": {"stats.yellow_card": yellow_card}})
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    return player

@api_router.put("/players/{player_id}/add-xp")
async def add_season_xp(player_id: str, xp: int):
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    new_xp = player.get('season_xp', 0) + xp
    current_level = player.get('season_level', 1)
    
    # Get active season for XP per level
    season = await db.seasons.find_one({"active": True}, {"_id": 0})
    xp_per_level = season.get('xp_per_level', 1000) if season else 1000
    
    # Calculate new level
    while new_xp >= xp_per_level:
        new_xp -= xp_per_level
        current_level += 1
    
    await db.players.update_one(
        {"id": player_id}, 
        {"$set": {"season_xp": new_xp, "season_level": current_level}}
    )
    return {"season_xp": new_xp, "season_level": current_level}

# ============ KINGDOM ROUTES ============

@api_router.post("/kingdoms", response_model=Kingdom)
async def create_kingdom(input: KingdomCreate):
    kingdom = Kingdom(**input.model_dump())
    doc = kingdom.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.kingdoms.insert_one(doc)
    return kingdom

@api_router.get("/kingdoms", response_model=List[Kingdom])
async def get_kingdoms():
    kingdoms = await db.kingdoms.find({}, {"_id": 0}).to_list(1000)
    return kingdoms

@api_router.delete("/kingdoms/{kingdom_id}")
async def delete_kingdom(kingdom_id: str):
    result = await db.kingdoms.delete_one({"id": kingdom_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Kingdom not found")
    # Also delete relations
    await db.kingdom_relations.delete_many({"$or": [{"kingdom_from": kingdom_id}, {"kingdom_to": kingdom_id}]})
    return {"message": "Kingdom deleted"}

@api_router.post("/kingdom-relations", response_model=KingdomRelation)
async def create_kingdom_relation(input: KingdomRelationCreate):
    # Check if relation exists
    existing = await db.kingdom_relations.find_one({
        "kingdom_from": input.kingdom_from,
        "kingdom_to": input.kingdom_to
    })
    if existing:
        await db.kingdom_relations.update_one(
            {"id": existing['id']},
            {"$set": {"relation_type": input.relation_type}}
        )
        return KingdomRelation(**{**existing, "relation_type": input.relation_type})
    
    relation = KingdomRelation(**input.model_dump())
    await db.kingdom_relations.insert_one(relation.model_dump())
    return relation

@api_router.get("/kingdom-relations/{kingdom_name}")
async def get_kingdom_relations(kingdom_name: str):
    relations = await db.kingdom_relations.find(
        {"$or": [{"kingdom_from": kingdom_name}, {"kingdom_to": kingdom_name}]},
        {"_id": 0}
    ).to_list(1000)
    
    result = {"enemy": [], "neutral": [], "ally": []}
    for r in relations:
        other = r['kingdom_to'] if r['kingdom_from'] == kingdom_name else r['kingdom_from']
        if r['relation_type'] in result:
            result[r['relation_type']].append(other)
    
    return result

# ============ COMPETITION ROUTES ============

@api_router.post("/competitions", response_model=Competition)
async def create_competition(input: CompetitionCreate):
    now = datetime.now(timezone.utc)
    competition = Competition(
        **{k: v for k, v in input.model_dump().items() if k != 'duration_hours'},
        start_time=now,
        end_time=datetime.fromtimestamp(now.timestamp() + input.duration_hours * 3600, tz=timezone.utc)
    )
    doc = serialize_doc(competition.model_dump())
    await db.competitions.insert_one(doc)
    return competition

@api_router.get("/competitions")
async def get_competitions(active_only: bool = False):
    query = {"active": True} if active_only else {}
    competitions = await db.competitions.find(query, {"_id": 0}).to_list(1000)
    return competitions

@api_router.get("/competitions/{competition_id}")
async def get_competition(competition_id: str):
    competition = await db.competitions.find_one({"id": competition_id}, {"_id": 0})
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    return competition

@api_router.put("/competitions/{competition_id}/start")
async def start_competition(competition_id: str):
    now = datetime.now(timezone.utc)
    await db.competitions.update_one(
        {"id": competition_id},
        {"$set": {"active": True, "start_time": now.isoformat()}}
    )
    return {"message": "Competition started"}

@api_router.put("/competitions/{competition_id}/stop")
async def stop_competition(competition_id: str):
    await db.competitions.update_one(
        {"id": competition_id},
        {"$set": {"active": False}}
    )
    return {"message": "Competition stopped"}

@api_router.put("/competitions/{competition_id}/score")
async def update_competition_score(competition_id: str, player_name: str, score: int):
    await db.competitions.update_one(
        {"id": competition_id},
        {"$set": {f"leaderboard.{player_name}": score}}
    )
    return {"message": "Score updated"}

@api_router.delete("/competitions/{competition_id}")
async def delete_competition(competition_id: str):
    result = await db.competitions.delete_one({"id": competition_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Competition not found")
    return {"message": "Competition deleted"}

# ============ SEASON ROUTES ============

@api_router.post("/seasons", response_model=Season)
async def create_season(input: SeasonCreate):
    season = Season(**input.model_dump())
    doc = serialize_doc(season.model_dump())
    await db.seasons.insert_one(doc)
    return season

@api_router.get("/seasons")
async def get_seasons():
    seasons = await db.seasons.find({}, {"_id": 0}).to_list(100)
    return seasons

@api_router.get("/seasons/active")
async def get_active_season():
    season = await db.seasons.find_one({"active": True}, {"_id": 0})
    if not season:
        raise HTTPException(status_code=404, detail="No active season")
    return season

@api_router.put("/seasons/{season_id}/activate")
async def activate_season(season_id: str):
    # Deactivate all seasons first
    await db.seasons.update_many({}, {"$set": {"active": False}})
    # Activate selected season
    await db.seasons.update_one({"id": season_id}, {"$set": {"active": True}})
    return {"message": "Season activated"}

@api_router.put("/seasons/{season_id}/xp-boost")
async def toggle_xp_boost(season_id: str, active: bool):
    await db.seasons.update_one({"id": season_id}, {"$set": {"xp_boost_active": active}})
    return {"message": f"XP Boost {'activated' if active else 'deactivated'}"}

@api_router.put("/seasons/{season_id}/rewards")
async def update_season_rewards(season_id: str, rewards: List[SeasonReward]):
    await db.seasons.update_one(
        {"id": season_id},
        {"$set": {"rewards": [r.model_dump() for r in rewards]}}
    )
    return {"message": "Rewards updated"}

@api_router.delete("/seasons/{season_id}")
async def delete_season(season_id: str):
    result = await db.seasons.delete_one({"id": season_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Season not found")
    return {"message": "Season deleted"}

# ============ QUEST ROUTES ============

@api_router.post("/quests", response_model=Quest)
async def create_quest(input: QuestCreate):
    quest = Quest(**input.model_dump())
    doc = serialize_doc(quest.model_dump())
    await db.quests.insert_one(doc)
    return quest

@api_router.get("/quests")
async def get_quests():
    quests = await db.quests.find({}, {"_id": 0}).to_list(1000)
    return quests

@api_router.put("/quests/{quest_id}/toggle")
async def toggle_quest(quest_id: str, active: bool):
    await db.quests.update_one({"id": quest_id}, {"$set": {"active": active}})
    return {"message": f"Quest {'activated' if active else 'deactivated'}"}

@api_router.delete("/quests/{quest_id}")
async def delete_quest(quest_id: str):
    result = await db.quests.delete_one({"id": quest_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Quest not found")
    return {"message": "Quest deleted"}

@api_router.get("/quests/player/{player_id}")
async def get_player_quest_progress(player_id: str):
    progress = await db.quest_progress.find({"player_id": player_id}, {"_id": 0}).to_list(1000)
    return progress

@api_router.post("/quests/player/{player_id}/{quest_id}/start")
async def start_quest(player_id: str, quest_id: str):
    existing = await db.quest_progress.find_one({"player_id": player_id, "quest_id": quest_id})
    if existing:
        await db.quest_progress.update_one({"id": existing['id']}, {"$set": {"started": True}})
    else:
        progress = QuestProgress(player_id=player_id, quest_id=quest_id, started=True)
        await db.quest_progress.insert_one(progress.model_dump())
    return {"message": "Quest started"}

@api_router.post("/quests/player/{player_id}/{quest_id}/complete")
async def complete_quest(player_id: str, quest_id: str):
    await db.quest_progress.update_one(
        {"player_id": player_id, "quest_id": quest_id},
        {"$set": {"completed": True}}
    )
    return {"message": "Quest completed"}

# ============ LOOT ROUTES ============

@api_router.post("/loot", response_model=LootItem)
async def create_loot_item(input: LootItemCreate):
    loot = LootItem(**input.model_dump())
    doc = serialize_doc(loot.model_dump())
    await db.loot.insert_one(doc)
    return loot

@api_router.get("/loot/player/{player_id}")
async def get_player_loot(player_id: str, page: int = 1, per_page: int = 21):
    skip = (page - 1) * per_page
    loot_items = await db.loot.find(
        {"player_id": player_id, "claimed": False},
        {"_id": 0}
    ).skip(skip).limit(per_page).to_list(per_page)
    
    total = await db.loot.count_documents({"player_id": player_id, "claimed": False})
    total_pages = (total + per_page - 1) // per_page
    
    return {"items": loot_items, "page": page, "total_pages": total_pages, "total": total}

@api_router.put("/loot/{loot_id}/claim")
async def claim_loot(loot_id: str):
    await db.loot.update_one({"id": loot_id}, {"$set": {"claimed": True}})
    return {"message": "Loot claimed"}

# ============ CHAT ICON ROUTES ============

@api_router.post("/chat-icons", response_model=ChatIcon)
async def create_chat_icon(input: ChatIconCreate):
    icon = ChatIcon(**input.model_dump())
    doc = serialize_doc(icon.model_dump())
    await db.chat_icons.insert_one(doc)
    return icon

@api_router.get("/chat-icons")
async def get_chat_icons():
    icons = await db.chat_icons.find({}, {"_id": 0}).to_list(1000)
    return icons

@api_router.delete("/chat-icons/{icon_id}")
async def delete_chat_icon(icon_id: str):
    result = await db.chat_icons.delete_one({"id": icon_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat icon not found")
    return {"message": "Chat icon deleted"}

# ============ MENU CONFIG & YAML EXPORT ============

@api_router.post("/menu-configs", response_model=MenuConfig)
async def create_menu_config(input: MenuConfigCreate):
    config = MenuConfig(**input.model_dump())
    doc = serialize_doc(config.model_dump())
    await db.menu_configs.insert_one(doc)
    return config

@api_router.get("/menu-configs")
async def get_menu_configs():
    configs = await db.menu_configs.find({}, {"_id": 0}).to_list(1000)
    return configs

@api_router.get("/menu-configs/{config_id}")
async def get_menu_config(config_id: str):
    config = await db.menu_configs.find_one({"id": config_id}, {"_id": 0})
    if not config:
        raise HTTPException(status_code=404, detail="Menu config not found")
    return config

@api_router.put("/menu-configs/{config_id}")
async def update_menu_config(config_id: str, input: MenuConfigCreate):
    await db.menu_configs.update_one(
        {"id": config_id},
        {"$set": input.model_dump()}
    )
    config = await db.menu_configs.find_one({"id": config_id}, {"_id": 0})
    return config

@api_router.delete("/menu-configs/{config_id}")
async def delete_menu_config(config_id: str):
    result = await db.menu_configs.delete_one({"id": config_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu config not found")
    return {"message": "Menu config deleted"}

@api_router.get("/menu-configs/{config_id}/yaml")
async def export_menu_yaml(config_id: str):
    config = await db.menu_configs.find_one({"id": config_id}, {"_id": 0})
    if not config:
        raise HTTPException(status_code=404, detail="Menu config not found")
    
    # Convert to DeluxeMenus format
    menu_yaml = {
        "menu_title": config['title'],
        "open_command": config['menu_name'],
        "size": config['size'],
        "items": {}
    }
    
    for slot in config.get('slots', []):
        item_key = f"slot_{slot['slot']}"
        menu_yaml['items'][item_key] = {
            "material": slot['material'],
            "slot": slot['slot'],
            "display_name": slot['display_name'],
            "lore": slot['lore']
        }
        if slot.get('commands'):
            menu_yaml['items'][item_key]['click_commands'] = slot['commands']
        if slot.get('permission'):
            menu_yaml['items'][item_key]['view_requirement'] = {
                "type": "has permission",
                "permission": slot['permission']
            }
    
    yaml_str = yaml.dump(menu_yaml, allow_unicode=True, default_flow_style=False)
    return {"yaml": yaml_str, "config": config}

@api_router.get("/export/all-menus-yaml")
async def export_all_menus_yaml():
    configs = await db.menu_configs.find({}, {"_id": 0}).to_list(1000)
    
    all_menus = {}
    for config in configs:
        menu_yaml = {
            "menu_title": config['title'],
            "open_command": config['menu_name'],
            "size": config['size'],
            "items": {}
        }
        
        for slot in config.get('slots', []):
            item_key = f"slot_{slot['slot']}"
            menu_yaml['items'][item_key] = {
                "material": slot['material'],
                "slot": slot['slot'],
                "display_name": slot['display_name'],
                "lore": slot['lore']
            }
            if slot.get('commands'):
                menu_yaml['items'][item_key]['click_commands'] = slot['commands']
            if slot.get('permission'):
                menu_yaml['items'][item_key]['view_requirement'] = {
                    "type": "has permission",
                    "permission": slot['permission']
                }
        
        all_menus[config['menu_name']] = menu_yaml
    
    yaml_str = yaml.dump(all_menus, allow_unicode=True, default_flow_style=False)
    return {"yaml": yaml_str, "count": len(configs)}

# ============ YAML IMPORT ============

class YamlImport(BaseModel):
    menu_name: str
    yaml_content: str

@api_router.post("/import-yaml")
async def import_yaml(input: YamlImport):
    """Import a DeluxeMenus YAML configuration"""
    try:
        # Parse YAML content
        parsed = yaml.safe_load(input.yaml_content)
        
        if not parsed:
            raise HTTPException(status_code=400, detail="Invalid YAML content")
        
        # Extract menu configuration
        title = parsed.get('menu_title', f'&8{input.menu_name}')
        size = parsed.get('size', 54)
        items = parsed.get('items', {})
        
        # Convert items to our slot format
        slots = []
        for item_key, item_data in items.items():
            slot_num = item_data.get('slot', 0)
            material = item_data.get('material', 'STONE')
            display_name = item_data.get('display_name', ' ')
            lore = item_data.get('lore', [])
            commands = item_data.get('click_commands', [])
            permission = None
            
            # Handle view requirements
            view_req = item_data.get('view_requirement', {})
            if view_req and view_req.get('type') == 'has permission':
                permission = view_req.get('permission')
            
            slots.append({
                "slot": slot_num,
                "material": material.upper(),
                "display_name": display_name,
                "lore": lore if isinstance(lore, list) else [lore],
                "commands": commands if isinstance(commands, list) else [commands] if commands else [],
                "permission": permission
            })
        
        # Check if menu already exists
        existing = await db.menu_configs.find_one({"menu_name": input.menu_name})
        if existing:
            await db.menu_configs.delete_one({"id": existing['id']})
        
        # Create menu config
        config = MenuConfig(
            menu_name=input.menu_name,
            title=title,
            size=size,
            slots=[MenuSlot(**s) for s in slots]
        )
        
        await db.menu_configs.insert_one(serialize_doc(config.model_dump()))
        
        return {"message": f"Menu '{input.menu_name}' imported successfully", "slots_count": len(slots)}
        
    except yaml.YAMLError as e:
        raise HTTPException(status_code=400, detail=f"YAML parse error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import error: {str(e)}")

# ============ SEED DEFAULT MENUS ============

@api_router.post("/seed/default-menus")
async def seed_default_menus():
    """Seed the database with default profile menu configuration"""
    
    # Check if already seeded
    existing = await db.menu_configs.find_one({"menu_name": "profile"})
    if existing:
        return {"message": "Default menus already seeded"}
    
    # Profile Menu
    profile_slots = [
        # Row 1 - All black panels
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        # Row 2 - 2 black, 2 white, skull, 2 white, 2 black
        {"slot": 9, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 10, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 11, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 12, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 13, "material": "PLAYER_HEAD", "display_name": "&e%player_name%", "lore": [
            "&7van &6%kingdoms_kingdom_name%&7!",
            "&7Rank in Kingdom: &e%kingdoms_rank%",
            " ",
            "&fKills: &c%statistic_player_kills%",
            "&fDeaths: &c%statistic_deaths%",
            "&fAfgeronde Quests: &a%quests_completed%/%quests_total%",
            "&fSpeeltijd: &b%statistic_time_played%",
            " ",
            "&fGele Kaart: &e%yellow_card%"
        ]},
        {"slot": 14, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 15, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 16, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        # Row 3
        {"slot": 18, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 19, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 20, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 21, "material": "NETHERITE_SWORD", "display_name": "&cEnemy/Hostile Kingdoms", "lore": [
            " ",
            "&7%kingdoms_enemies%"
        ], "commands": []},
        {"slot": 22, "material": "COMPASS", "display_name": "&eNeutral Kingdoms", "lore": [
            "&7%kingdoms_neutrals%"
        ]},
        {"slot": 23, "material": "SHIELD", "display_name": "&aAlly/Friends Kingdoms", "lore": [
            "&7%kingdoms_allies%"
        ]},
        {"slot": 24, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 25, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        # Row 4
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 28, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 29, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 30, "material": "SPAWNER", "display_name": "&6Competities", "lore": [
            " ",
            "&7Klik hier om competities te bekijken"
        ], "commands": ["[player] dm open competitions %player%"]},
        {"slot": 31, "material": "WILD_ARMOR_TRIM_SMITHING_TEMPLATE", "display_name": "&dWorld Quests", "lore": [
            "&7Afgeronde Quests: &a%quests_completed%/%quests_total%",
            " ",
            "&7Klik hier om alle quests",
            "&7in de wereld te bekijken"
        ], "commands": ["[player] dm open world_quests %player%"]},
        {"slot": 32, "material": "SKULL_BANNER_PATTERN", "display_name": "&5Season Pass", "lore": [
            " ",
            "&7Klik hier om je statistieken en",
            "&7verder beloningen van de &e%season_name% &7te bekijken.",
            " ",
            "&eSeason XP Booster:",
            "&7Je ontvangt nu 2x zoveel XP!",
            " ",
            "&7Dit seizoen loopt van:",
            "&e%season_start% &7tot &e%season_end%"
        ], "commands": ["[player] dm open season_pass %player%"]},
        {"slot": 33, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 34, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        # Row 5
        {"slot": 36, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 37, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 38, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 39, "material": "AMETHYST_CLUSTER", "display_name": "&5Refinery", "lore": [
            " ",
            "&7Klik hier om naar je",
            "&7refinery te kijken"
        ], "commands": ["[player] dm open refinery %player%"]},
        {"slot": 40, "material": "CHEST", "display_name": "&eLoot", "lore": [
            " ",
            "&7Klik hier om je",
            "&7loot te bekijken"
        ], "commands": ["[player] dm open loot %player%"]},
        {"slot": 41, "material": "SPIRE_ARMOR_TRIM_SMITHING_TEMPLATE", "display_name": "&bChat Icons", "lore": [
            " ",
            "&7Klik hier om alle icons",
            "&7te bekijken"
        ], "commands": ["[player] dm open chat_icons %player%"]},
        {"slot": 42, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 43, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 44, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        # Row 6 - All black panels
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 54)],
    ]
    
    profile_config = MenuConfig(
        menu_name="profile",
        title="&8Profiel",
        size=54,
        slots=[MenuSlot(**s) for s in profile_slots]
    )
    
    await db.menu_configs.insert_one(serialize_doc(profile_config.model_dump()))
    
    # Competitions Menu
    competitions_slots = [
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 10, "material": "LIME_STAINED_GLASS_PANE", "display_name": "&aCategorie 3", "lore": []},
        {"slot": 11, "material": "LIME_STAINED_GLASS_PANE", "display_name": "&aCategorie 3", "lore": []},
        {"slot": 12, "material": "RED_STAINED_GLASS_PANE", "display_name": "&cPVP", "lore": []},
        {"slot": 13, "material": "RED_STAINED_GLASS_PANE", "display_name": "&cPVP", "lore": []},
        {"slot": 14, "material": "RED_STAINED_GLASS_PANE", "display_name": "&cPVP", "lore": []},
        {"slot": 15, "material": "ORANGE_STAINED_GLASS_PANE", "display_name": "&6Grinding", "lore": []},
        {"slot": 16, "material": "ORANGE_STAINED_GLASS_PANE", "display_name": "&6Grinding", "lore": []},
        {"slot": 17, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(18, 27)],
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(27, 36)],
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(36, 40)],
        {"slot": 40, "material": "BARRIER", "display_name": "&cTerug naar Profiel", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open profile %player%"]},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(41, 45)],
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 54)],
    ]
    
    competitions_config = MenuConfig(
        menu_name="competitions",
        title="&8Competities Menu",
        size=54,
        slots=[MenuSlot(**s) for s in competitions_slots]
    )
    
    await db.menu_configs.insert_one(serialize_doc(competitions_config.model_dump()))
    
    # World Quests Menu
    world_quests_slots = [
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(10, 17)],
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 18, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(19, 26)],
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(28, 35)],
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 36, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(37, 44)],
        {"slot": 44, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 49)],
        {"slot": 49, "material": "BARRIER", "display_name": "&cTerug naar Profiel", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open profile %player%"]},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(50, 54)],
    ]
    
    world_quests_config = MenuConfig(
        menu_name="world_quests",
        title="&8World Quests",
        size=54,
        slots=[MenuSlot(**s) for s in world_quests_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(world_quests_config.model_dump()))
    
    # Season Pass Menu
    season_pass_slots = [
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "LIGHT_GRAY_STAINED_GLASS_PANE", "display_name": "&7Progressie %season_progress%%", "lore": ["&7Vorder door XP te verdienen"]} for i in range(10, 17)],
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 18, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(19, 26)],
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 28, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 29, "material": "FILLED_MAP", "display_name": "&eBekijk jouw statistieken", "lore": [
            " ",
            "&7Klik hier om jouw statistieken",
            "&7te bekijken van de huidige season pass."
        ], "commands": ["[player] dm open season_stats %player%"]},
        {"slot": 30, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 31, "material": "PLAYER_HEAD", "display_name": "&6Progressie", "lore": [
            " ",
            "&7Jouw level: &e%season_level%",
            "&7XP tot Level-up: &b%season_xp%/%season_xp_needed%",
            " ",
            "&7Zodra je over de %season_xp_needed% XP komt ga",
            "&7je een level omhoog. Bij elk level",
            "&7kan je beloningen claimen in het",
            "&7beloningen menu."
        ], "commands": ["[player] dm open season_pass %player%"]},
        {"slot": 32, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 33, "material": "ENDER_CHEST", "display_name": "&dClaim hier jouw beloningen", "lore": [
            " ",
            "&7Klik hier om beloningen te",
            "&7claimen van de huidige season pass."
        ], "commands": ["[player] dm open season_rewards %player%"]},
        {"slot": 34, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 36, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(37, 44)],
        {"slot": 44, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 49)],
        {"slot": 49, "material": "RED_STAINED_GLASS_PANE", "display_name": "&cTerug naar Profiel", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open profile %player%"]},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(50, 54)],
    ]
    
    season_pass_config = MenuConfig(
        menu_name="season_pass",
        title="&8Season Pass",
        size=54,
        slots=[MenuSlot(**s) for s in season_pass_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(season_pass_config.model_dump()))
    
    # Season Stats Menu
    season_stats_slots = [
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 10, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bGespeelde Uren", "lore": ["&7Aantal: &e%statistic_hours_played%"]},
        {"slot": 11, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bBlokken Geplaatst", "lore": ["&7Aantal: &e%statistic_blocks_placed%"]},
        {"slot": 12, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bBlokken Gesloopt", "lore": ["&7Aantal: &e%statistic_blocks_broken%"]},
        {"slot": 13, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMonsters Gedood", "lore": ["&7Aantal: &e%statistic_mob_kills%"]},
        {"slot": 14, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMonsterbazen Gedood", "lore": ["&7Aantal: &e%statistic_boss_kills%"]},
        {"slot": 15, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bVissen Gevangen", "lore": ["&7Aantal: &e%statistic_fish_caught%"]},
        {"slot": 16, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMeters Gevaren", "lore": ["&7Aantal: &e%statistic_boat_distance%"]},
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 18, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 19, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMeters Gelopen", "lore": ["&7Aantal: &e%statistic_walk_distance%"]},
        {"slot": 20, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMeters Gesprint", "lore": ["&7Aantal: &e%statistic_sprint_distance%"]},
        {"slot": 21, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bSchade Gedaan (PvP)", "lore": ["&7Aantal: &e%statistic_damage_dealt%"]},
        {"slot": 22, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bSchade Gekregen (PvP)", "lore": ["&7Aantal: &e%statistic_damage_taken%"]},
        {"slot": 23, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bSpelers Gedood", "lore": ["&7Aantal: &e%statistic_player_kills%"]},
        {"slot": 24, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bDagelijkse Logins", "lore": ["&7Aantal: &e%statistic_daily_logins%"]},
        {"slot": 25, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMeters Gezwommen", "lore": ["&7Aantal: &e%statistic_swim_distance%"]},
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 28, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bKoeien Gedood", "lore": ["&7Aantal: &e%statistic_cow_kills%"]},
        {"slot": 29, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bKippen Gedood", "lore": ["&7Aantal: &e%statistic_chicken_kills%"]},
        {"slot": 30, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bEieren Gegooid", "lore": ["&7Aantal: &e%statistic_eggs_thrown%"]},
        {"slot": 31, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bLocaties Bezocht", "lore": ["&7Aantal: &e%statistic_locations_visited%"]},
        {"slot": 32, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bQuests Afgerond", "lore": ["&7Aantal: &e%quests_completed%"]},
        {"slot": 33, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bPaarden Gefokt", "lore": ["&7Aantal: &e%statistic_horses_bred%"]},
        {"slot": 34, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bMeters Paard Gereden", "lore": ["&7Aantal: &e%statistic_horse_distance%"]},
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 36, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 37, "material": "BLUE_STAINED_GLASS_PANE", "display_name": "&bSchapen Gedood", "lore": ["&7Aantal: &e%statistic_sheep_kills%"]},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(38, 44)],
        {"slot": 44, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 49)],
        {"slot": 49, "material": "RED_STAINED_GLASS_PANE", "display_name": "&cTerug naar Season Pass", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open season_pass %player%"]},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(50, 54)],
    ]
    
    season_stats_config = MenuConfig(
        menu_name="season_stats",
        title="&8Season %season_name%",
        size=54,
        slots=[MenuSlot(**s) for s in season_stats_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(season_stats_config.model_dump()))
    
    # Season Rewards Menu
    season_rewards_slots = [
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "YELLOW_STAINED_GLASS_PANE", "display_name": "&eStandard Pass", "lore": ["&7Gratis beloningen voor alle spelers"]},
        {"slot": 10, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 11, "material": "CHEST_MINECART", "display_name": "&eLevel 1 Beloning", "lore": ["&7Klik om te claimen", " ", "&7Vereist: Level 1"], "commands": ["[player] dm open claim_reward_1 %player%"]},
        {"slot": 12, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 13, "material": "CHEST_MINECART", "display_name": "&eLevel 3 Beloning", "lore": ["&7Klik om te claimen", " ", "&7Vereist: Level 3"], "commands": ["[player] dm open claim_reward_3 %player%"]},
        {"slot": 14, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 15, "material": "CHEST_MINECART", "display_name": "&eLevel 5 Beloning", "lore": ["&7Klik om te claimen", " ", "&7Vereist: Level 5"], "commands": ["[player] dm open claim_reward_5 %player%"]},
        {"slot": 16, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 18, "material": "ORANGE_STAINED_GLASS_PANE", "display_name": "&6Premium Pass", "lore": ["&7Extra beloningen voor premium spelers"]},
        {"slot": 19, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 20, "material": "CHEST_MINECART", "display_name": "&6Level 1 Premium", "lore": ["&7Klik om te claimen", " ", "&7Vereist: Level 1 + Premium"], "commands": ["[player] dm open claim_premium_1 %player%"]},
        {"slot": 21, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 22, "material": "CHEST_MINECART", "display_name": "&6Level 3 Premium", "lore": ["&7Klik om te claimen", " ", "&7Vereist: Level 3 + Premium"], "commands": ["[player] dm open claim_premium_3 %player%"]},
        {"slot": 23, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 24, "material": "CHEST_MINECART", "display_name": "&6Level 5 Premium", "lore": ["&7Klik om te claimen", " ", "&7Vereist: Level 5 + Premium"], "commands": ["[player] dm open claim_premium_5 %player%"]},
        {"slot": 25, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(28, 35)],
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 36, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 37, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 38, "material": "PINK_STAINED_GLASS_PANE", "display_name": "&dVorige Levels", "lore": ["&7Bekijk level beloningen 1-7"], "commands": ["[player] dm open season_rewards %player%"]},
        {"slot": 39, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 40, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 41, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 42, "material": "PINK_STAINED_GLASS_PANE", "display_name": "&dVolgende Levels", "lore": ["&7Bekijk level beloningen 8-14"], "commands": ["[player] dm open season_rewards_2 %player%"]},
        {"slot": 43, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 44, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 49)],
        {"slot": 49, "material": "RED_STAINED_GLASS_PANE", "display_name": "&cTerug naar Season Pass", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open season_pass %player%"]},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(50, 54)],
    ]
    
    season_rewards_config = MenuConfig(
        menu_name="season_rewards",
        title="&8%season_name% Rewards",
        size=54,
        slots=[MenuSlot(**s) for s in season_rewards_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(season_rewards_config.model_dump()))
    
    # Refinery Menu
    refinery_slots = [
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 10, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 1", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 11, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 2", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 12, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 3", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 13, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 4", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 14, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 5", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 15, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 6", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 16, "material": "GRAY_STAINED_GLASS_PANE", "display_name": "&7Refinery Slot 7", "lore": ["&7Plaats Raw Titanium hier", " ", "&7Klik om te verwerken"]},
        {"slot": 17, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(18, 27)],
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(27, 36)],
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(36, 40)],
        {"slot": 40, "material": "BARRIER", "display_name": "&cTerug naar Profiel", "lore": ["&7Brengt je terug naar het hoofdmenu."], "commands": ["[player] dm open profile %player%"]},
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(41, 45)],
        *[{"slot": i, "material": "WHITE_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 54)],
    ]
    
    refinery_config = MenuConfig(
        menu_name="refinery",
        title="&8Refinery",
        size=54,
        slots=[MenuSlot(**s) for s in refinery_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(refinery_config.model_dump()))
    
    # Loot Menu
    loot_slots = [
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(10, 17)],
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 18, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(19, 26)],
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(28, 35)],
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(36, 42)],
        {"slot": 42, "material": "GOLD_NUGGET", "display_name": "&eVolgende Pagina", "lore": ["&7Klik voor meer loot"], "commands": ["[player] dm open loot_2 %player%"]},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(43, 45)],
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 49)],
        {"slot": 49, "material": "BARRIER", "display_name": "&cTerug naar Profiel", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open profile %player%"]},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(50, 54)],
    ]
    
    loot_config = MenuConfig(
        menu_name="loot",
        title="&8Loot",
        size=54,
        slots=[MenuSlot(**s) for s in loot_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(loot_config.model_dump()))
    
    # Chat Icons Menu
    chat_icons_slots = [
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(9)],
        {"slot": 9, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(10, 17)],
        {"slot": 17, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 18, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(19, 26)],
        {"slot": 26, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 27, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(28, 35)],
        {"slot": 35, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        {"slot": 36, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "AIR", "display_name": " ", "lore": []} for i in range(37, 44)],
        {"slot": 44, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(45, 48)],
        {"slot": 48, "material": "AIR", "display_name": " ", "lore": []},
        {"slot": 49, "material": "BARRIER", "display_name": "&cTerug naar Profiel", "lore": ["&7Klik om terug te gaan"], "commands": ["[player] dm open profile %player%"]},
        {"slot": 50, "material": "AIR", "display_name": " ", "lore": []},
        *[{"slot": i, "material": "BLACK_STAINED_GLASS_PANE", "display_name": " ", "lore": []} for i in range(51, 54)],
    ]
    
    # Add placeholder for "no icons" barrier
    chat_icons_slots.append({"slot": 22, "material": "BARRIER", "display_name": "&cJe bezit geen chat icons", "lore": ["&7Verdien of koop chat icons", "&7om ze hier te zien."]})
    
    chat_icons_config = MenuConfig(
        menu_name="chat_icons",
        title="&8Chat Icons",
        size=54,
        slots=[MenuSlot(**s) for s in chat_icons_slots]
    )
    await db.menu_configs.insert_one(serialize_doc(chat_icons_config.model_dump()))
    
    return {"message": "Default menus seeded successfully", "menus": ["profile", "competitions", "world_quests", "season_pass", "season_stats", "season_rewards", "refinery", "loot", "chat_icons"]}

# ============ STATISTICS (for Season) ============

class PlayerSeasonStats(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_id: str
    season_id: str
    played_hours: int = 0
    blocks_placed: int = 0
    blocks_broken: int = 0
    mobs_killed: int = 0
    bosses_killed: int = 0
    fish_caught: int = 0
    meters_sailed: int = 0
    meters_walked: int = 0
    meters_sprinted: int = 0
    damage_dealt: int = 0
    damage_received: int = 0
    players_killed: int = 0
    daily_logins: int = 0
    meters_swum: int = 0
    cows_killed: int = 0
    chickens_killed: int = 0
    eggs_thrown: int = 0
    locations_visited: int = 0
    quests_completed: int = 0
    horses_bred: int = 0
    meters_horse_ridden: int = 0

@api_router.get("/season-stats/{player_id}/{season_id}")
async def get_player_season_stats(player_id: str, season_id: str):
    stats = await db.season_stats.find_one(
        {"player_id": player_id, "season_id": season_id},
        {"_id": 0}
    )
    if not stats:
        # Create default stats
        default_stats = PlayerSeasonStats(player_id=player_id, season_id=season_id)
        await db.season_stats.insert_one(default_stats.model_dump())
        return default_stats.model_dump()
    return stats

@api_router.put("/season-stats/{player_id}/{season_id}")
async def update_player_season_stats(player_id: str, season_id: str, stats: Dict[str, int]):
    await db.season_stats.update_one(
        {"player_id": player_id, "season_id": season_id},
        {"$set": stats},
        upsert=True
    )
    return {"message": "Stats updated"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

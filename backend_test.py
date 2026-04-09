import requests
import sys
import json
from datetime import datetime, timezone

class MinecraftMenuAPITester:
    def __init__(self, base_url="https://profile-menu-system.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.created_ids = {
            'players': [],
            'kingdoms': [],
            'competitions': [],
            'seasons': [],
            'quests': [],
            'menu_configs': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'name': name,
                    'endpoint': endpoint,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'endpoint': endpoint,
                'error': str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Create status check
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data={"client_name": "test_client"}
        )
        
        # Get status checks
        self.run_test("Get Status Checks", "GET", "status", 200)
        return success

    def test_player_endpoints(self):
        """Test player CRUD operations"""
        # Create player
        player_data = {
            "player_name": f"TestPlayer_{datetime.now().strftime('%H%M%S')}",
            "kingdom_name": "TestKingdom",
            "kingdom_rank": "Burger"
        }
        
        success, response = self.run_test(
            "Create Player",
            "POST",
            "players",
            200,
            data=player_data
        )
        
        if success and 'id' in response:
            player_id = response['id']
            self.created_ids['players'].append(player_id)
            
            # Get all players
            self.run_test("Get All Players", "GET", "players", 200)
            
            # Get specific player
            self.run_test("Get Player by ID", "GET", f"players/{player_id}", 200)
            
            # Get player by name
            self.run_test("Get Player by Name", "GET", f"players/name/{player_data['player_name']}", 200)
            
            # Update player
            update_data = {
                "kingdom_name": "UpdatedKingdom",
                "kingdom_rank": "Ridder"
            }
            self.run_test("Update Player", "PUT", f"players/{player_id}", 200, data=update_data)
            
            # Toggle yellow card
            self.run_test("Toggle Yellow Card", "PUT", f"players/{player_id}/yellow-card?yellow_card=true", 200)
            
            # Add season XP
            self.run_test("Add Season XP", "PUT", f"players/{player_id}/add-xp?xp=500", 200)
            
        return success

    def test_kingdom_endpoints(self):
        """Test kingdom CRUD operations"""
        # Create kingdom
        kingdom_data = {
            "name": f"TestKingdom_{datetime.now().strftime('%H%M%S')}",
            "owner": "TestOwner"
        }
        
        success, response = self.run_test(
            "Create Kingdom",
            "POST",
            "kingdoms",
            200,
            data=kingdom_data
        )
        
        if success and 'id' in response:
            kingdom_id = response['id']
            self.created_ids['kingdoms'].append(kingdom_id)
            
            # Get all kingdoms
            self.run_test("Get All Kingdoms", "GET", "kingdoms", 200)
            
            # Create second kingdom for relations
            kingdom2_data = {
                "name": f"TestKingdom2_{datetime.now().strftime('%H%M%S')}",
                "owner": "TestOwner2"
            }
            success2, response2 = self.run_test("Create Second Kingdom", "POST", "kingdoms", 200, data=kingdom2_data)
            
            if success2 and 'id' in response2:
                kingdom2_id = response2['id']
                self.created_ids['kingdoms'].append(kingdom2_id)
                
                # Create kingdom relation
                relation_data = {
                    "kingdom_from": kingdom_data['name'],
                    "kingdom_to": kingdom2_data['name'],
                    "relation_type": "ally"
                }
                self.run_test("Create Kingdom Relation", "POST", "kingdom-relations", 200, data=relation_data)
                
                # Get kingdom relations
                self.run_test("Get Kingdom Relations", "GET", f"kingdom-relations/{kingdom_data['name']}", 200)
            
        return success

    def test_competition_endpoints(self):
        """Test competition CRUD operations"""
        # Create competition
        competition_data = {
            "name": f"Test Competition {datetime.now().strftime('%H%M%S')}",
            "category": "pvp",
            "stat_type": "damage_dealt",
            "min_score": 100,
            "duration_hours": 24,
            "rewards": [
                {"place": 1, "items": ["Diamond Sword", "100 XP"]},
                {"place": 2, "items": ["Iron Sword", "50 XP"]}
            ]
        }
        
        success, response = self.run_test(
            "Create Competition",
            "POST",
            "competitions",
            200,
            data=competition_data
        )
        
        if success and 'id' in response:
            competition_id = response['id']
            self.created_ids['competitions'].append(competition_id)
            
            # Get all competitions
            self.run_test("Get All Competitions", "GET", "competitions", 200)
            
            # Get specific competition
            self.run_test("Get Competition by ID", "GET", f"competitions/{competition_id}", 200)
            
            # Start competition
            self.run_test("Start Competition", "PUT", f"competitions/{competition_id}/start", 200)
            
            # Update competition score
            self.run_test("Update Competition Score", "PUT", f"competitions/{competition_id}/score?player_name=TestPlayer&score=150", 200)
            
            # Stop competition
            self.run_test("Stop Competition", "PUT", f"competitions/{competition_id}/stop", 200)
            
        return success

    def test_season_endpoints(self):
        """Test season CRUD operations"""
        # Create season
        start_date = datetime.now(timezone.utc)
        end_date = datetime(2024, 12, 31, tzinfo=timezone.utc)
        
        season_data = {
            "name": "Lente",
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "xp_per_level": 1000,
            "rewards": [
                {
                    "level": 1,
                    "standard_rewards": ["Iron Ingot"],
                    "premium_rewards": ["Diamond"]
                }
            ]
        }
        
        success, response = self.run_test(
            "Create Season",
            "POST",
            "seasons",
            200,
            data=season_data
        )
        
        if success and 'id' in response:
            season_id = response['id']
            self.created_ids['seasons'].append(season_id)
            
            # Get all seasons
            self.run_test("Get All Seasons", "GET", "seasons", 200)
            
            # Activate season
            self.run_test("Activate Season", "PUT", f"seasons/{season_id}/activate", 200)
            
            # Get active season
            self.run_test("Get Active Season", "GET", "seasons/active", 200)
            
            # Toggle XP boost
            self.run_test("Toggle XP Boost", "PUT", f"seasons/{season_id}/xp-boost?active=true", 200)
            
            # Update season rewards
            rewards_data = [
                {
                    "level": 2,
                    "standard_rewards": ["Gold Ingot"],
                    "premium_rewards": ["Emerald"]
                }
            ]
            self.run_test("Update Season Rewards", "PUT", f"seasons/{season_id}/rewards", 200, data=rewards_data)
            
        return success

    def test_quest_endpoints(self):
        """Test quest CRUD operations"""
        # Create quest
        quest_data = {
            "name": f"Test Quest {datetime.now().strftime('%H%M%S')}",
            "description": "This is a test quest for API testing",
            "rewards": ["64 Diamonds", "Iron Sword", "1000 XP"]
        }
        
        success, response = self.run_test(
            "Create Quest",
            "POST",
            "quests",
            200,
            data=quest_data
        )
        
        if success and 'id' in response:
            quest_id = response['id']
            self.created_ids['quests'].append(quest_id)
            
            # Get all quests
            self.run_test("Get All Quests", "GET", "quests", 200)
            
            # Toggle quest active status
            self.run_test("Toggle Quest Active", "PUT", f"quests/{quest_id}/toggle?active=false", 200)
            
            # Test quest progress endpoints if we have a player
            if self.created_ids['players']:
                player_id = self.created_ids['players'][0]
                
                # Start quest for player
                self.run_test("Start Quest for Player", "POST", f"quests/player/{player_id}/{quest_id}/start", 200)
                
                # Get player quest progress
                self.run_test("Get Player Quest Progress", "GET", f"quests/player/{player_id}", 200)
                
                # Complete quest for player
                self.run_test("Complete Quest for Player", "POST", f"quests/player/{player_id}/{quest_id}/complete", 200)
            
        return success

    def test_menu_config_endpoints(self):
        """Test menu configuration endpoints"""
        # Seed default menus first
        self.run_test("Seed Default Menus", "POST", "seed/default-menus", 200)
        
        # Get all menu configs
        success, response = self.run_test("Get All Menu Configs", "GET", "menu-configs", 200)
        
        if success and response:
            # Test YAML export for first menu
            if len(response) > 0:
                config_id = response[0]['id']
                self.run_test("Export Menu YAML", "GET", f"menu-configs/{config_id}/yaml", 200)
            
            # Test export all menus YAML
            self.run_test("Export All Menus YAML", "GET", "export/all-menus-yaml", 200)
        
        # Create custom menu config
        menu_data = {
            "menu_name": f"test_menu_{datetime.now().strftime('%H%M%S')}",
            "title": "&8Test Menu",
            "slots": [
                {
                    "slot": 0,
                    "material": "DIAMOND",
                    "display_name": "&bTest Item",
                    "lore": ["&7This is a test item"],
                    "commands": ["say Hello World"]
                }
            ]
        }
        
        success, response = self.run_test(
            "Create Menu Config",
            "POST",
            "menu-configs",
            200,
            data=menu_data
        )
        
        if success and 'id' in response:
            config_id = response['id']
            self.created_ids['menu_configs'].append(config_id)
            
            # Get specific menu config
            self.run_test("Get Menu Config by ID", "GET", f"menu-configs/{config_id}", 200)
            
            # Update menu config
            updated_menu_data = {
                "menu_name": menu_data['menu_name'],
                "title": "&8Updated Test Menu",
                "slots": menu_data['slots']
            }
            self.run_test("Update Menu Config", "PUT", f"menu-configs/{config_id}", 200, data=updated_menu_data)
        
        return success

    def test_additional_endpoints(self):
        """Test additional endpoints like loot, chat icons, etc."""
        # Test loot endpoints if we have a player
        if self.created_ids['players']:
            player_id = self.created_ids['players'][0]
            
            # Create loot item
            loot_data = {
                "player_id": player_id,
                "item_name": "Test Loot",
                "item_data": "minecraft:diamond",
                "source": "season"
            }
            success, response = self.run_test("Create Loot Item", "POST", "loot", 200, data=loot_data)
            
            # Get player loot
            self.run_test("Get Player Loot", "GET", f"loot/player/{player_id}", 200)
            
            if success and 'id' in response:
                loot_id = response['id']
                # Claim loot
                self.run_test("Claim Loot", "PUT", f"loot/{loot_id}/claim", 200)
        
        # Test chat icons
        chat_icon_data = {
            "name": "Test Icon",
            "icon_texture": "test_texture",
            "permission": "test.permission"
        }
        success, response = self.run_test("Create Chat Icon", "POST", "chat-icons", 200, data=chat_icon_data)
        
        # Get all chat icons
        self.run_test("Get All Chat Icons", "GET", "chat-icons", 200)
        
        # Test season stats if we have player and season
        if self.created_ids['players'] and self.created_ids['seasons']:
            player_id = self.created_ids['players'][0]
            season_id = self.created_ids['seasons'][0]
            
            # Get player season stats
            self.run_test("Get Player Season Stats", "GET", f"season-stats/{player_id}/{season_id}", 200)
            
            # Update player season stats
            stats_data = {
                "played_hours": 10,
                "blocks_placed": 100,
                "mobs_killed": 50
            }
            self.run_test("Update Player Season Stats", "PUT", f"season-stats/{player_id}/{season_id}", 200, data=stats_data)

    def cleanup_test_data(self):
        """Clean up created test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete created menu configs
        for config_id in self.created_ids['menu_configs']:
            self.run_test("Delete Menu Config", "DELETE", f"menu-configs/{config_id}", 200)
        
        # Delete created quests
        for quest_id in self.created_ids['quests']:
            self.run_test("Delete Quest", "DELETE", f"quests/{quest_id}", 200)
        
        # Delete created seasons
        for season_id in self.created_ids['seasons']:
            self.run_test("Delete Season", "DELETE", f"seasons/{season_id}", 200)
        
        # Delete created competitions
        for competition_id in self.created_ids['competitions']:
            self.run_test("Delete Competition", "DELETE", f"competitions/{competition_id}", 200)
        
        # Delete created kingdoms
        for kingdom_id in self.created_ids['kingdoms']:
            self.run_test("Delete Kingdom", "DELETE", f"kingdoms/{kingdom_id}", 200)

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Minecraft Menu Configurator API Tests")
        print(f"   Base URL: {self.base_url}")
        
        # Test basic endpoints
        self.test_root_endpoint()
        self.test_status_endpoints()
        
        # Test main feature endpoints
        self.test_player_endpoints()
        self.test_kingdom_endpoints()
        self.test_competition_endpoints()
        self.test_season_endpoints()
        self.test_quest_endpoints()
        self.test_menu_config_endpoints()
        self.test_additional_endpoints()
        
        # Cleanup
        self.cleanup_test_data()
        
        # Print results
        print(f"\n📊 Test Results:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Tests Failed: {len(self.failed_tests)}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in self.failed_tests:
                error_msg = test.get('error', f"Expected {test.get('expected')}, got {test.get('actual')}")
                print(f"   - {test['name']}: {error_msg}")
        
        return len(self.failed_tests) == 0

def main():
    tester = MinecraftMenuAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())
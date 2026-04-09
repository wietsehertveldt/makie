import { useState } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  Layout, 
  Download, 
  Upload, 
  FileCode, 
  Copy,
  Sparkles,
  Trophy,
  ScrollText,
  Package,
  MessageSquare,
  Gem,
  Users,
  Shield
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Pre-built menu templates
const MENU_TEMPLATES = [
  {
    id: "shop_menu",
    name: "Shop Menu",
    description: "Basis shop menu met categorieën en items",
    icon: Package,
    color: "#FFCC00",
    config: {
      menu_name: "shop",
      title: "&8Shop",
      size: 54,
      slots: [
        ...Array.from({length: 9}, (_, i) => ({ slot: i, material: "BLACK_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 9, material: "BLACK_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 10, material: "DIAMOND_SWORD", display_name: "&cWapens", lore: ["&7Klik om wapens te bekijken"], commands: ["[player] dm open shop_weapons %player%"] },
        { slot: 11, material: "DIAMOND_CHESTPLATE", display_name: "&bArmor", lore: ["&7Klik om armor te bekijken"], commands: ["[player] dm open shop_armor %player%"] },
        { slot: 12, material: "GOLDEN_APPLE", display_name: "&6Consumables", lore: ["&7Klik om items te bekijken"], commands: ["[player] dm open shop_consumables %player%"] },
        { slot: 13, material: "OAK_SAPLING", display_name: "&aBlokken", lore: ["&7Klik om blokken te bekijken"], commands: ["[player] dm open shop_blocks %player%"] },
        { slot: 14, material: "ENCHANTED_BOOK", display_name: "&dEnchants", lore: ["&7Klik om enchants te bekijken"], commands: ["[player] dm open shop_enchants %player%"] },
        { slot: 15, material: "EMERALD", display_name: "&aSpecials", lore: ["&7Klik om specials te bekijken"], commands: ["[player] dm open shop_specials %player%"] },
        { slot: 16, material: "PLAYER_HEAD", display_name: "&eMijn Account", lore: ["&7Balans: &a$%vault_eco_balance%"], commands: [] },
        { slot: 17, material: "BLACK_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        ...Array.from({length: 27}, (_, i) => ({ slot: 18 + i, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        ...Array.from({length: 4}, (_, i) => ({ slot: 45 + i, material: "BLACK_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 49, material: "BARRIER", display_name: "&cSluiten", lore: ["&7Klik om te sluiten"], commands: ["[close]"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 50 + i, material: "BLACK_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
      ]
    }
  },
  {
    id: "crates_menu",
    name: "Crates Menu",
    description: "Crate keys en rewards overzicht",
    icon: Gem,
    color: "#AA00FF",
    config: {
      menu_name: "crates",
      title: "&5Crates",
      size: 54,
      slots: [
        ...Array.from({length: 9}, (_, i) => ({ slot: i, material: "PURPLE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 9, material: "PURPLE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 10, material: "TRIPWIRE_HOOK", display_name: "&aCommon Crate", lore: ["&7Je hebt: &e%excellentcrates_keys_common%", " ", "&7Klik voor rewards preview"], commands: ["[player] crates preview common"] },
        { slot: 11, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 12, material: "TRIPWIRE_HOOK", display_name: "&bRare Crate", lore: ["&7Je hebt: &e%excellentcrates_keys_rare%", " ", "&7Klik voor rewards preview"], commands: ["[player] crates preview rare"] },
        { slot: 13, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 14, material: "TRIPWIRE_HOOK", display_name: "&dEpic Crate", lore: ["&7Je hebt: &e%excellentcrates_keys_epic%", " ", "&7Klik voor rewards preview"], commands: ["[player] crates preview epic"] },
        { slot: 15, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 16, material: "TRIPWIRE_HOOK", display_name: "&6Legendary Crate", lore: ["&7Je hebt: &e%excellentcrates_keys_legendary%", " ", "&7Klik voor rewards preview"], commands: ["[player] crates preview legendary"] },
        { slot: 17, material: "PURPLE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        ...Array.from({length: 27}, (_, i) => ({ slot: 18 + i, material: "BLACK_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        ...Array.from({length: 4}, (_, i) => ({ slot: 45 + i, material: "PURPLE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 49, material: "ARROW", display_name: "&cTerug", lore: ["&7Klik om terug te gaan"], commands: ["[close]"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 50 + i, material: "PURPLE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
      ]
    }
  },
  {
    id: "warps_menu",
    name: "Warps Menu",
    description: "Server warps en teleport locaties",
    icon: Users,
    color: "#00AAFF",
    config: {
      menu_name: "warps",
      title: "&9Warps",
      size: 54,
      slots: [
        ...Array.from({length: 9}, (_, i) => ({ slot: i, material: "LIGHT_BLUE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 9, material: "LIGHT_BLUE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 10, material: "GRASS_BLOCK", display_name: "&aSpawn", lore: ["&7Teleporteer naar spawn", " ", "&eKlik om te teleporteren"], commands: ["[player] warp spawn"] },
        { slot: 11, material: "DIAMOND_ORE", display_name: "&bMines", lore: ["&7Ga naar de mijnen", " ", "&eKlik om te teleporteren"], commands: ["[player] warp mines"] },
        { slot: 12, material: "CHEST", display_name: "&6Shop", lore: ["&7Bezoek de shop", " ", "&eKlik om te teleporteren"], commands: ["[player] warp shop"] },
        { slot: 13, material: "IRON_SWORD", display_name: "&cPVP Arena", lore: ["&7Ga vechten!", " ", "&eKlik om te teleporteren"], commands: ["[player] warp pvp"] },
        { slot: 14, material: "ENDER_PEARL", display_name: "&5The End", lore: ["&7Ga naar The End", " ", "&eKlik om te teleporteren"], commands: ["[player] warp end"] },
        { slot: 15, material: "NETHERRACK", display_name: "&4Nether", lore: ["&7Ga naar de Nether", " ", "&eKlik om te teleporteren"], commands: ["[player] warp nether"] },
        { slot: 16, material: "HAY_BLOCK", display_name: "&eFarm", lore: ["&7Ga naar de farm", " ", "&eKlik om te teleporteren"], commands: ["[player] warp farm"] },
        { slot: 17, material: "LIGHT_BLUE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        ...Array.from({length: 27}, (_, i) => ({ slot: 18 + i, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        ...Array.from({length: 4}, (_, i) => ({ slot: 45 + i, material: "LIGHT_BLUE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 49, material: "BARRIER", display_name: "&cSluiten", lore: ["&7Klik om te sluiten"], commands: ["[close]"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 50 + i, material: "LIGHT_BLUE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
      ]
    }
  },
  {
    id: "ranks_menu",
    name: "Ranks Menu",
    description: "Donatie ranks overzicht",
    icon: Shield,
    color: "#FFD700",
    config: {
      menu_name: "ranks",
      title: "&6Ranks",
      size: 54,
      slots: [
        ...Array.from({length: 9}, (_, i) => ({ slot: i, material: "GOLD_BLOCK", display_name: " ", lore: [] })),
        { slot: 9, material: "GOLD_BLOCK", display_name: " ", lore: [] },
        { slot: 10, material: "LEATHER_CHESTPLATE", display_name: "&7VIP", lore: ["&7Prijs: &a€5.00", " ", "&fVoordelen:", "&7- /fly command", "&7- 2 homes", "&7- VIP kit", " ", "&eKlik voor meer info"] },
        { slot: 11, material: "IRON_CHESTPLATE", display_name: "&fVIP+", lore: ["&7Prijs: &a€10.00", " ", "&fVoordelen:", "&7- Alles van VIP", "&7- /nick command", "&7- 5 homes", " ", "&eKlik voor meer info"] },
        { slot: 12, material: "GOLDEN_CHESTPLATE", display_name: "&6MVP", lore: ["&7Prijs: &a€20.00", " ", "&fVoordelen:", "&7- Alles van VIP+", "&7- /hat command", "&7- 10 homes", " ", "&eKlik voor meer info"] },
        { slot: 13, material: "DIAMOND_CHESTPLATE", display_name: "&bMVP+", lore: ["&7Prijs: &a€35.00", " ", "&fVoordelen:", "&7- Alles van MVP", "&7- /pweather", "&7- 20 homes", " ", "&eKlik voor meer info"] },
        { slot: 14, material: "NETHERITE_CHESTPLATE", display_name: "&dLegend", lore: ["&7Prijs: &a€50.00", " ", "&fVoordelen:", "&7- Alles van MVP+", "&7- /feed /heal", "&7- Unlimited homes", " ", "&eKlik voor meer info"] },
        { slot: 15, material: "ELYTRA", display_name: "&5Mythic", lore: ["&7Prijs: &a€75.00", " ", "&fVoordelen:", "&7- Alles van Legend", "&7- Custom prefix", "&7- Priority support", " ", "&eKlik voor meer info"] },
        { slot: 16, material: "NETHER_STAR", display_name: "&c&lIMMORTAL", lore: ["&7Prijs: &a€100.00", " ", "&fVoordelen:", "&7- ALLES!", "&7- Exclusive perks", "&7- Direct staff contact", " ", "&eKlik voor meer info"] },
        { slot: 17, material: "GOLD_BLOCK", display_name: " ", lore: [] },
        ...Array.from({length: 27}, (_, i) => ({ slot: 18 + i, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 40, material: "EMERALD", display_name: "&aKoop op store.server.nl", lore: ["&7Klik om de webshop te openen"], commands: ["[message] &aBezoek: &fstore.server.nl"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 45 + i, material: "GOLD_BLOCK", display_name: " ", lore: [] })),
        { slot: 49, material: "BARRIER", display_name: "&cSluiten", lore: ["&7Klik om te sluiten"], commands: ["[close]"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 50 + i, material: "GOLD_BLOCK", display_name: " ", lore: [] })),
      ]
    }
  },
  {
    id: "help_menu",
    name: "Help Menu",
    description: "Server help en informatie",
    icon: MessageSquare,
    color: "#00FF66",
    config: {
      menu_name: "help",
      title: "&aHelp",
      size: 54,
      slots: [
        ...Array.from({length: 9}, (_, i) => ({ slot: i, material: "LIME_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 9, material: "LIME_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 10, material: "BOOK", display_name: "&eServer Regels", lore: ["&7Lees de server regels", " ", "&aKlik om te openen"], commands: ["[player] dm open rules %player%"] },
        { slot: 11, material: "COMPASS", display_name: "&bCommands", lore: ["&7Bekijk alle commands", " ", "&aKlik om te openen"], commands: ["[player] dm open commands %player%"] },
        { slot: 12, material: "OAK_SIGN", display_name: "&6FAQ", lore: ["&7Veelgestelde vragen", " ", "&aKlik om te openen"], commands: ["[player] dm open faq %player%"] },
        { slot: 13, material: "PLAYER_HEAD", display_name: "&dStaff Team", lore: ["&7Ontmoet ons team", " ", "&aKlik om te openen"], commands: ["[player] dm open staff %player%"] },
        { slot: 14, material: "PAPER", display_name: "&cTicket Maken", lore: ["&7Hulp nodig? Maak een ticket!", " ", "&aKlik om te openen"], commands: ["[player] ticket create"] },
        { slot: 15, material: "ENDER_EYE", display_name: "&5Discord", lore: ["&7Join onze Discord!", " ", "&aKlik voor link"], commands: ["[message] &aJoin: &fdiscord.gg/server"] },
        { slot: 16, material: "EXPERIENCE_BOTTLE", display_name: "&aTips & Tricks", lore: ["&7Handige tips voor beginners", " ", "&aKlik om te openen"], commands: ["[player] dm open tips %player%"] },
        { slot: 17, material: "LIME_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        ...Array.from({length: 27}, (_, i) => ({ slot: 18 + i, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        ...Array.from({length: 4}, (_, i) => ({ slot: 45 + i, material: "LIME_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 49, material: "BARRIER", display_name: "&cSluiten", lore: ["&7Klik om te sluiten"], commands: ["[close]"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 50 + i, material: "LIME_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
      ]
    }
  },
  {
    id: "kits_menu",
    name: "Kits Menu",
    description: "Dagelijkse en rank kits",
    icon: Trophy,
    color: "#FF6600",
    config: {
      menu_name: "kits",
      title: "&6Kits",
      size: 54,
      slots: [
        ...Array.from({length: 9}, (_, i) => ({ slot: i, material: "ORANGE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 9, material: "ORANGE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        { slot: 10, material: "WOODEN_SWORD", display_name: "&fStarter Kit", lore: ["&7Basis kit voor iedereen", " ", "&7Cooldown: &e24 uur", "&7Status: %essentials_kit_time_until_available_starter%", " ", "&aKlik om te claimen"], commands: ["[player] kit starter"] },
        { slot: 11, material: "STONE_SWORD", display_name: "&aDaily Kit", lore: ["&7Dagelijkse beloning", " ", "&7Cooldown: &e24 uur", " ", "&aKlik om te claimen"], commands: ["[player] kit daily"] },
        { slot: 12, material: "IRON_SWORD", display_name: "&7VIP Kit", lore: ["&7Exclusief voor VIP", " ", "&7Cooldown: &e12 uur", " ", "&eVereist: VIP rank"], commands: ["[player] kit vip"], permission: "group.vip" },
        { slot: 13, material: "GOLDEN_SWORD", display_name: "&6MVP Kit", lore: ["&7Exclusief voor MVP", " ", "&7Cooldown: &e6 uur", " ", "&eVereist: MVP rank"], commands: ["[player] kit mvp"], permission: "group.mvp" },
        { slot: 14, material: "DIAMOND_SWORD", display_name: "&bMVP+ Kit", lore: ["&7Exclusief voor MVP+", " ", "&7Cooldown: &e3 uur", " ", "&eVereist: MVP+ rank"], commands: ["[player] kit mvpplus"], permission: "group.mvpplus" },
        { slot: 15, material: "NETHERITE_SWORD", display_name: "&dLegend Kit", lore: ["&7Exclusief voor Legend", " ", "&7Cooldown: &e1 uur", " ", "&eVereist: Legend rank"], commands: ["[player] kit legend"], permission: "group.legend" },
        { slot: 16, material: "TRIDENT", display_name: "&5Mythic Kit", lore: ["&7Exclusief voor Mythic", " ", "&7Geen cooldown!", " ", "&eVereist: Mythic rank"], commands: ["[player] kit mythic"], permission: "group.mythic" },
        { slot: 17, material: "ORANGE_STAINED_GLASS_PANE", display_name: " ", lore: [] },
        ...Array.from({length: 27}, (_, i) => ({ slot: 18 + i, material: "WHITE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        ...Array.from({length: 4}, (_, i) => ({ slot: 45 + i, material: "ORANGE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
        { slot: 49, material: "BARRIER", display_name: "&cSluiten", lore: ["&7Klik om te sluiten"], commands: ["[close]"] },
        ...Array.from({length: 4}, (_, i) => ({ slot: 50 + i, material: "ORANGE_STAINED_GLASS_PANE", display_name: " ", lore: [] })),
      ]
    }
  },
];

export const TemplatesPage = () => {
  const [yamlInput, setYamlInput] = useState("");
  const [importName, setImportName] = useState("");
  const [importing, setImporting] = useState(false);

  const handleUseTemplate = async (template) => {
    try {
      // Check if menu already exists
      const existing = await axios.get(`${API}/menu-configs`);
      const exists = existing.data.find(m => m.menu_name === template.config.menu_name);
      
      if (exists) {
        if (!window.confirm(`Menu "${template.config.menu_name}" bestaat al. Wil je het overschrijven?`)) {
          return;
        }
        await axios.delete(`${API}/menu-configs/${exists.id}`);
      }

      await axios.post(`${API}/menu-configs`, template.config);
      toast.success(`Template "${template.name}" toegevoegd!`);
    } catch (error) {
      console.error("Error adding template:", error);
      toast.error("Kon template niet toevoegen");
    }
  };

  const handleImportYaml = async () => {
    if (!yamlInput.trim() || !importName.trim()) {
      toast.error("Vul menu naam en YAML in");
      return;
    }

    setImporting(true);
    try {
      // Parse YAML and convert to our format
      const response = await axios.post(`${API}/import-yaml`, {
        menu_name: importName,
        yaml_content: yamlInput
      });
      
      toast.success(`Menu "${importName}" geïmporteerd!`);
      setYamlInput("");
      setImportName("");
    } catch (error) {
      console.error("Error importing YAML:", error);
      toast.error("Kon YAML niet importeren. Check de syntax.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="templates-page">
        <div className="mb-6">
          <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
            Menu Templates
          </h1>
          <p className="text-[#888888] mt-1">
            Kant-en-klare menu's en YAML import
          </p>
        </div>

        {/* YAML Import Section */}
        <div className="mc-card mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="text-[#00FF66]" size={20} />
            <h2 className="font-['Chivo'] font-bold">YAML Importeren</h2>
          </div>
          <p className="text-sm text-[#888888] mb-4">
            Plak een bestaande DeluxeMenus YAML configuratie om te importeren.
          </p>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <Label className="form-label">YAML Configuratie</Label>
              <Textarea
                value={yamlInput}
                onChange={(e) => setYamlInput(e.target.value)}
                placeholder={`menu_title: "&8Mijn Menu"
open_command: mijnmenu
size: 54
items:
  slot_0:
    material: DIAMOND
    slot: 0
    display_name: "&bDiamond"
    lore:
      - "&7Een mooie diamond"`}
                rows={12}
                className="font-mono text-xs"
                data-testid="yaml-import-input"
              />
            </div>
            <div>
              <Label className="form-label">Menu Naam</Label>
              <Input
                value={importName}
                onChange={(e) => setImportName(e.target.value)}
                placeholder="mijn_menu"
                className="mb-4"
                data-testid="import-name-input"
              />
              
              <Button 
                onClick={handleImportYaml}
                className="btn-primary w-full"
                disabled={importing}
                data-testid="import-yaml-btn"
              >
                <Upload size={16} />
                <span className="ml-2">{importing ? "Importeren..." : "Importeer YAML"}</span>
              </Button>

              <div className="mt-4 p-3 bg-[#0a0a0a] border border-[#2A2A2A]">
                <p className="text-xs text-[#888888] mb-2">Ondersteunde formaten:</p>
                <ul className="text-xs text-[#666666] space-y-1">
                  <li>• DeluxeMenus YAML</li>
                  <li>• Standaard item format</li>
                  <li>• Lore met kleur codes</li>
                  <li>• Click commands</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Layout className="text-[#FFCC00]" size={20} />
            <h2 className="font-['Chivo'] font-bold">Kant-en-klare Templates</h2>
          </div>
          <p className="text-sm text-[#888888] mb-4">
            Klik op een template om deze toe te voegen aan je menu collectie.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MENU_TEMPLATES.map((template) => {
            const Icon = template.icon;
            return (
              <div 
                key={template.id}
                className="mc-card hover:border-[#2A2A2A] transition-colors cursor-pointer group"
                onClick={() => handleUseTemplate(template)}
                data-testid={`template-${template.id}`}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="p-3 border border-[#2A2A2A]"
                    style={{ color: template.color }}
                  >
                    <Icon size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-['Chivo'] font-bold">{template.name}</h3>
                    <p className="text-xs text-[#888888] mt-1">{template.description}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-xs text-[#555555]">
                        {template.config.slots.length} slots
                      </span>
                      <span className="text-xs text-[#00FF66] opacity-0 group-hover:opacity-100 transition-opacity">
                        Klik om toe te voegen →
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Template Info */}
        <div className="mc-card mt-8">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="text-[#002FA7]" size={20} />
            <h3 className="font-['Chivo'] font-bold">Eigen Templates Maken</h3>
          </div>
          <p className="text-sm text-[#888888]">
            Je kan ook je eigen menu's configureren via de <strong>Profiel Menu</strong> pagina 
            en deze exporteren als YAML. Deze kunnen later weer geïmporteerd worden op andere servers.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="p-3 bg-[#0a0a0a] border border-[#2A2A2A]">
              <p className="text-xs text-[#FFCC00] font-bold mb-1">Stap 1</p>
              <p className="text-xs text-[#888888]">Configureer menu via Profiel Menu editor</p>
            </div>
            <div className="p-3 bg-[#0a0a0a] border border-[#2A2A2A]">
              <p className="text-xs text-[#FFCC00] font-bold mb-1">Stap 2</p>
              <p className="text-xs text-[#888888]">Exporteer als YAML via YAML Export</p>
            </div>
            <div className="p-3 bg-[#0a0a0a] border border-[#2A2A2A]">
              <p className="text-xs text-[#FFCC00] font-bold mb-1">Stap 3</p>
              <p className="text-xs text-[#888888]">Importeer op andere servers</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TemplatesPage;

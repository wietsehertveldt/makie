import Sidebar from "@/components/Sidebar";
import { 
  FileDown, 
  FolderOpen, 
  Terminal, 
  CheckCircle,
  AlertCircle,
  BookOpen,
  Settings,
  Zap
} from "lucide-react";

export const HandleidingPage = () => {
  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="handleiding-page">
        <div className="mb-8">
          <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
            Handleiding
          </h1>
          <p className="text-[#888888] mt-1">
            Hoe je de menu's op je server installeert
          </p>
        </div>

        {/* Quick Start */}
        <div className="mc-card mb-6 border-l-4 border-l-[#00FF66]">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="text-[#00FF66]" size={24} />
            <h2 className="font-['Chivo'] font-bold text-xl">Quick Start</h2>
          </div>
          <ol className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <span className="bg-[#002FA7] text-white w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
              <span>Configureer je menu's in deze tool (Profiel Menu, Competities, etc.)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-[#002FA7] text-white w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
              <span>Ga naar <strong>YAML Export</strong> en download de bestanden</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-[#002FA7] text-white w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
              <span>Plaats de .yml bestanden in <code className="bg-[#1A1A1A] px-2 py-0.5">/plugins/DeluxeMenus/gui_menus/</code></span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-[#002FA7] text-white w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
              <span>Voer <code className="bg-[#1A1A1A] px-2 py-0.5">/dm reload</code> uit op je server</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-[#002FA7] text-white w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">5</span>
              <span>Test met <code className="bg-[#1A1A1A] px-2 py-0.5">/dm open profile %player%</code></span>
            </li>
          </ol>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vereiste Plugins */}
          <div className="mc-card">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="text-[#FFCC00]" size={20} />
              <h3 className="font-['Chivo'] font-bold">Vereiste Plugins</h3>
            </div>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#00FF66]" />
                <span><strong>DeluxeMenus</strong> - Menu systeem</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#00FF66]" />
                <span><strong>PlaceholderAPI</strong> - Placeholders</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#00FF66]" />
                <span><strong>KingdomsX</strong> - Kingdom systeem</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle size={14} className="text-[#00FF66]" />
                <span><strong>LuckPerms</strong> - Permissies</span>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-[#2A2A2A]">
              <p className="text-xs text-[#888888]">
                PlaceholderAPI expansions installeren:
              </p>
              <code className="block bg-[#0a0a0a] p-2 mt-2 text-xs text-[#00FF66]">
                /papi ecloud download Player<br/>
                /papi ecloud download Statistic<br/>
                /papi ecloud download LuckPerms<br/>
                /papi ecloud download Kingdoms<br/>
                /papi reload
              </code>
            </div>
          </div>

          {/* Bestanden Structuur */}
          <div className="mc-card">
            <div className="flex items-center gap-3 mb-4">
              <FolderOpen className="text-[#FFCC00]" size={20} />
              <h3 className="font-['Chivo'] font-bold">Bestanden Structuur</h3>
            </div>
            <pre className="text-xs text-[#888888] bg-[#0a0a0a] p-3 overflow-x-auto">
{`plugins/
├── DeluxeMenus/
│   ├── config.yml
│   └── gui_menus/
│       ├── profile.yml        ← Profiel menu
│       ├── competitions.yml   ← Competities
│       ├── season_pass.yml    ← Season Pass
│       ├── world_quests.yml   ← Quests
│       ├── loot.yml           ← Loot menu
│       ├── refinery.yml       ← Refinery
│       └── chat_icons.yml     ← Chat Icons
├── KingdomsX/
├── LuckPerms/
└── PlaceholderAPI/`}
            </pre>
          </div>

          {/* Command Syntax */}
          <div className="mc-card">
            <div className="flex items-center gap-3 mb-4">
              <Terminal className="text-[#FFCC00]" size={20} />
              <h3 className="font-['Chivo'] font-bold">Command Syntax (DeluxeMenus)</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-[#888888] text-xs uppercase mb-1">Menu openen voor speler:</p>
                <code className="block bg-[#0a0a0a] p-2 text-[#00FF66]">
                  [player] dm open menu_naam %player%
                </code>
              </div>
              <div>
                <p className="text-[#888888] text-xs uppercase mb-1">Console command:</p>
                <code className="block bg-[#0a0a0a] p-2 text-[#00FF66]">
                  [console] give %player% diamond 64
                </code>
              </div>
              <div>
                <p className="text-[#888888] text-xs uppercase mb-1">Bericht naar speler:</p>
                <code className="block bg-[#0a0a0a] p-2 text-[#00FF66]">
                  [message] &aJe hebt geklikt!
                </code>
              </div>
              <div>
                <p className="text-[#888888] text-xs uppercase mb-1">Menu sluiten:</p>
                <code className="block bg-[#0a0a0a] p-2 text-[#00FF66]">
                  [close]
                </code>
              </div>
            </div>
          </div>

          {/* Permissies */}
          <div className="mc-card">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="text-[#FFCC00]" size={20} />
              <h3 className="font-['Chivo'] font-bold">LuckPerms Permissies</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <code className="text-[#00FF66]">deluxemenus.menu.profile</code>
                <span className="text-[#888888]">Profiel openen</span>
              </div>
              <div className="flex justify-between">
                <code className="text-[#00FF66]">server.premium</code>
                <span className="text-[#888888]">Premium pass</span>
              </div>
              <div className="flex justify-between">
                <code className="text-[#00FF66]">server.staff</code>
                <span className="text-[#888888]">Staff functies</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-[#2A2A2A]">
              <p className="text-xs text-[#888888] mb-2">Permissie toevoegen:</p>
              <code className="block bg-[#0a0a0a] p-2 text-xs text-[#00FF66]">
                /lp user [speler] permission set deluxemenus.menu.profile true
              </code>
            </div>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="mc-card mt-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="text-[#FF3333]" size={20} />
            <h3 className="font-['Chivo'] font-bold">Veelvoorkomende Problemen</h3>
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-[#0a0a0a] border-l-2 border-[#FF3333]">
              <p className="font-bold text-sm">Menu opent niet</p>
              <p className="text-xs text-[#888888] mt-1">
                • Check of het bestand in <code>/gui_menus/</code> staat<br/>
                • Voer <code>/dm reload</code> uit<br/>
                • Check YAML syntax met een validator
              </p>
            </div>
            <div className="p-3 bg-[#0a0a0a] border-l-2 border-[#FFCC00]">
              <p className="font-bold text-sm">Placeholders werken niet</p>
              <p className="text-xs text-[#888888] mt-1">
                • Installeer de juiste PAPI expansions<br/>
                • Check met <code>/papi parse me %placeholder%</code><br/>
                • Zorg dat PlaceholderAPI geladen is voor DeluxeMenus
              </p>
            </div>
            <div className="p-3 bg-[#0a0a0a] border-l-2 border-[#002FA7]">
              <p className="font-bold text-sm">Items tonen niet</p>
              <p className="text-xs text-[#888888] mt-1">
                • Check of materiaal namen correct zijn (bijv. NETHERITE_SWORD)<br/>
                • Sommige items bestaan niet in oudere versies<br/>
                • Gebruik <code>/dm list</code> om menu's te checken
              </p>
            </div>
          </div>
        </div>

        {/* Server Setup Script */}
        <div className="mc-card mt-6">
          <div className="flex items-center gap-3 mb-4">
            <FileDown className="text-[#00FF66]" size={20} />
            <h3 className="font-['Chivo'] font-bold">Automatisch /profile Command</h3>
          </div>
          <p className="text-sm text-[#888888] mb-3">
            Voeg dit toe aan je <code>commands.yml</code> of gebruik een alias plugin:
          </p>
          <pre className="bg-[#0a0a0a] p-4 text-xs text-[#00FF66] overflow-x-auto">
{`# In DeluxeMenus config.yml onder het menu:
open_command: profile

# Of met EssentialsX alias:
# /plugins/Essentials/config.yml
aliases:
  profile:
    - "dm open profile %player%"`}
          </pre>
        </div>
      </main>
    </div>
  );
};

export default HandleidingPage;

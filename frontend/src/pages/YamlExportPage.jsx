import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download, Copy, FileCode, Check } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const YamlExportPage = () => {
  const [menuConfigs, setMenuConfigs] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [yamlContent, setYamlContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchMenuConfigs();
  }, []);

  const fetchMenuConfigs = async () => {
    try {
      const response = await axios.get(`${API}/menu-configs`);
      setMenuConfigs(response.data);
      if (response.data.length > 0) {
        handleSelectMenu(response.data[0]);
      }
    } catch (error) {
      console.error("Error fetching menu configs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMenu = async (menu) => {
    setSelectedMenu(menu);
    try {
      const response = await axios.get(`${API}/menu-configs/${menu.id}/yaml`);
      setYamlContent(response.data.yaml);
    } catch (error) {
      console.error("Error fetching YAML:", error);
    }
  };

  const handleExportAll = async () => {
    try {
      const response = await axios.get(`${API}/export/all-menus-yaml`);
      const blob = new Blob([response.data.yaml], { type: "text/yaml" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "deluxemenus_all_menus.yml";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Alle menu's geëxporteerd!");
    } catch (error) {
      toast.error("Kon niet exporteren");
    }
  };

  const handleDownloadSingle = () => {
    if (!selectedMenu || !yamlContent) return;
    const blob = new Blob([yamlContent], { type: "text/yaml" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedMenu.menu_name}.yml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success("Menu gedownload!");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(yamlContent);
    setCopied(true);
    toast.success("Gekopieerd naar klembord!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="yaml-export-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              YAML Export
            </h1>
            <p className="text-[#888888] mt-1">
              Exporteer menu configuraties voor DeluxeMenus
            </p>
          </div>

          <Button 
            onClick={handleExportAll} 
            className="btn-primary"
            data-testid="export-all-btn"
          >
            <Download size={16} />
            <span className="ml-2">Alle Menu's Exporteren</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Menu List */}
          <div className="lg:col-span-1">
            <div className="mc-card">
              <h3 className="font-['Chivo'] font-bold text-sm mb-3">Menu's</h3>
              <div className="space-y-1">
                {loading ? (
                  <p className="text-[#888888] text-sm">Laden...</p>
                ) : menuConfigs.length === 0 ? (
                  <p className="text-[#888888] text-sm">Geen menu's gevonden</p>
                ) : (
                  menuConfigs.map((menu) => (
                    <button
                      key={menu.id}
                      onClick={() => handleSelectMenu(menu)}
                      className={`
                        w-full text-left p-3 text-sm flex items-center gap-2
                        ${selectedMenu?.id === menu.id 
                          ? "bg-[#002FA7] text-white" 
                          : "hover:bg-[#1A1A1A]"
                        }
                      `}
                      data-testid={`select-menu-${menu.menu_name}`}
                    >
                      <FileCode size={16} />
                      <div>
                        <p className="font-medium">{menu.menu_name}</p>
                        <p className="text-xs opacity-70">{menu.slots?.length || 0} slots</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Usage Info */}
            <div className="mc-card mt-4">
              <h4 className="font-['Chivo'] font-bold text-sm mb-2">Gebruik</h4>
              <ol className="text-xs text-[#888888] space-y-2 list-decimal list-inside">
                <li>Download het YAML bestand</li>
                <li>Plaats in <code className="text-[#00FF66]">/plugins/DeluxeMenus/gui_menus/</code></li>
                <li>Voer <code className="text-[#00FF66]">/dm reload</code> uit</li>
                <li>Test met <code className="text-[#00FF66]">/dm open menu_name</code></li>
              </ol>
            </div>
          </div>

          {/* YAML Preview */}
          <div className="lg:col-span-3">
            <div className="mc-card">
              <div className="mc-card-header flex justify-between items-center">
                <h3 className="font-['Chivo'] font-bold">
                  {selectedMenu ? `${selectedMenu.menu_name}.yml` : "Selecteer een menu"}
                </h3>
                {selectedMenu && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      data-testid="copy-yaml-btn"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span className="ml-1">{copied ? "Gekopieerd" : "Kopiëren"}</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadSingle}
                      data-testid="download-yaml-btn"
                    >
                      <Download size={14} />
                      <span className="ml-1">Download</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="yaml-block max-h-[600px] overflow-auto" data-testid="yaml-preview">
                {yamlContent || "# Selecteer een menu om YAML te bekijken"}
              </div>
            </div>

            {/* Placeholders Info */}
            <div className="mc-card mt-4">
              <h4 className="font-['Chivo'] font-bold text-sm mb-3">PlaceholderAPI Placeholders</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[#888888] uppercase tracking-wider mb-1">KingdomsX</p>
                  <ul className="space-y-1 text-[#00FF66]">
                    <li>%kingdoms_kingdom_name%</li>
                    <li>%kingdoms_rank%</li>
                    <li>%kingdoms_enemies%</li>
                    <li>%kingdoms_allies%</li>
                    <li>%kingdoms_neutrals%</li>
                  </ul>
                </div>
                <div>
                  <p className="text-[#888888] uppercase tracking-wider mb-1">Statistieken</p>
                  <ul className="space-y-1 text-[#00FF66]">
                    <li>%statistic_player_kills%</li>
                    <li>%statistic_deaths%</li>
                    <li>%statistic_time_played%</li>
                    <li>%player_name%</li>
                  </ul>
                </div>
                <div>
                  <p className="text-[#888888] uppercase tracking-wider mb-1">Custom</p>
                  <ul className="space-y-1 text-[#00FF66]">
                    <li>%quests_completed%</li>
                    <li>%quests_total%</li>
                    <li>%season_name%</li>
                    <li>%yellow_card%</li>
                  </ul>
                </div>
                <div>
                  <p className="text-[#888888] uppercase tracking-wider mb-1">LuckPerms</p>
                  <ul className="space-y-1 text-[#00FF66]">
                    <li>%luckperms_prefix%</li>
                    <li>%luckperms_suffix%</li>
                    <li>%luckperms_primary_group_name%</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default YamlExportPage;

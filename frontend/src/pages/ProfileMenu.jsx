import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import MinecraftInventory from "@/components/MinecraftInventory";
import SlotEditor from "@/components/SlotEditor";
import BulkSlotEditor from "@/components/BulkSlotEditor";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Save, RefreshCw, Eye, EyeOff, Paintbrush, Grid3X3 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProfileMenu = () => {
  const [menuConfigs, setMenuConfigs] = useState([]);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [menuConfig, setMenuConfig] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedSlotData, setSelectedSlotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSlotNumbers, setShowSlotNumbers] = useState(false);
  const [showBulkEditor, setShowBulkEditor] = useState(false);

  useEffect(() => {
    fetchMenuConfigs();
  }, []);

  useEffect(() => {
    if (selectedMenuId && menuConfigs.length > 0) {
      const menu = menuConfigs.find(m => m.id === selectedMenuId);
      setMenuConfig(menu);
    }
  }, [selectedMenuId, menuConfigs]);

  const fetchMenuConfigs = async () => {
    try {
      const response = await axios.get(`${API}/menu-configs`);
      
      if (response.data.length === 0) {
        // Seed default menus if not exists
        await axios.post(`${API}/seed/default-menus`);
        const refreshed = await axios.get(`${API}/menu-configs`);
        setMenuConfigs(refreshed.data);
        const profileMenu = refreshed.data.find(m => m.menu_name === "profile");
        if (profileMenu) {
          setSelectedMenuId(profileMenu.id);
          setMenuConfig(profileMenu);
        }
      } else {
        setMenuConfigs(response.data);
        const profileMenu = response.data.find(m => m.menu_name === "profile");
        if (profileMenu) {
          setSelectedMenuId(profileMenu.id);
          setMenuConfig(profileMenu);
        } else if (response.data.length > 0) {
          setSelectedMenuId(response.data[0].id);
          setMenuConfig(response.data[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching menu config:", error);
      toast.error("Kon menu configuratie niet laden");
    } finally {
      setLoading(false);
    }
  };

  const handleMenuChange = (menuId) => {
    setSelectedMenuId(menuId);
    setSelectedSlot(null);
    setSelectedSlotData(null);
    setShowBulkEditor(false);
  };

  const handleSlotClick = (slot, slotData) => {
    if (showBulkEditor) return; // Don't open single editor in bulk mode
    setSelectedSlot(slot);
    setSelectedSlotData(slotData || { slot, material: "", display_name: "", lore: [], commands: [] });
  };

  const handleSlotSave = async (updatedSlot) => {
    try {
      const updatedSlots = [...(menuConfig?.slots || [])];
      const existingIndex = updatedSlots.findIndex(s => s.slot === updatedSlot.slot);
      
      if (existingIndex >= 0) {
        updatedSlots[existingIndex] = updatedSlot;
      } else {
        updatedSlots.push(updatedSlot);
      }

      const updatedConfig = {
        ...menuConfig,
        slots: updatedSlots,
      };

      await axios.put(`${API}/menu-configs/${menuConfig.id}`, {
        menu_name: menuConfig.menu_name,
        title: menuConfig.title,
        slots: updatedSlots,
      });

      setMenuConfig(updatedConfig);
      setSelectedSlot(null);
      setSelectedSlotData(null);
      toast.success("Slot opgeslagen!");
    } catch (error) {
      console.error("Error saving slot:", error);
      toast.error("Kon slot niet opslaan");
    }
  };

  const handleSaveAll = async () => {
    try {
      await axios.put(`${API}/menu-configs/${menuConfig.id}`, {
        menu_name: menuConfig.menu_name,
        title: menuConfig.title,
        slots: menuConfig.slots,
      });
      // Update local state
      setMenuConfigs(prev => prev.map(m => m.id === menuConfig.id ? menuConfig : m));
      toast.success("Menu configuratie opgeslagen!");
    } catch (error) {
      console.error("Error saving menu:", error);
      toast.error("Kon menu niet opslaan");
    }
  };

  // Bulk update handler - real-time preview
  const handleBulkUpdate = async (updates) => {
    const updatedSlots = [...(menuConfig?.slots || [])];
    
    updates.forEach(update => {
      const existingIndex = updatedSlots.findIndex(s => s.slot === update.slot);
      if (existingIndex >= 0) {
        updatedSlots[existingIndex] = update;
      } else {
        updatedSlots.push(update);
      }
    });

    const updatedConfig = {
      ...menuConfig,
      slots: updatedSlots,
    };

    // Update local state immediately for real-time preview
    setMenuConfig(updatedConfig);

    // Save to backend
    try {
      await axios.put(`${API}/menu-configs/${menuConfig.id}`, {
        menu_name: menuConfig.menu_name,
        title: menuConfig.title,
        slots: updatedSlots,
      });
    } catch (error) {
      console.error("Error bulk saving:", error);
      toast.error("Kon bulk update niet opslaan");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505]">
        <Sidebar />
        <main className="main-content flex items-center justify-center">
          <div className="text-[#888888]">Laden...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="profile-menu-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              Menu Editor
            </h1>
            <p className="text-[#888888] mt-1">
              Configureer en bewerk alle menu's
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={showBulkEditor ? "default" : "outline"}
              onClick={() => {
                setShowBulkEditor(!showBulkEditor);
                setSelectedSlot(null);
              }}
              data-testid="toggle-bulk-editor-btn"
            >
              <Paintbrush size={16} />
              <span className="ml-2">Bulk Edit</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowSlotNumbers(!showSlotNumbers)}
              data-testid="toggle-slot-numbers-btn"
            >
              {showSlotNumbers ? <EyeOff size={16} /> : <Eye size={16} />}
              <span className="ml-2">Nummers</span>
            </Button>
            <Button
              variant="outline"
              onClick={fetchMenuConfigs}
              data-testid="refresh-menu-btn"
            >
              <RefreshCw size={16} />
            </Button>
            <Button
              onClick={handleSaveAll}
              className="btn-primary"
              data-testid="save-menu-btn"
            >
              <Save size={16} />
              <span className="ml-2">Opslaan</span>
            </Button>
          </div>
        </div>

        {/* Menu Selector */}
        <div className="mb-4">
          <Select value={selectedMenuId || ""} onValueChange={handleMenuChange}>
            <SelectTrigger className="w-full md:w-[300px]" data-testid="menu-selector">
              <SelectValue placeholder="Selecteer een menu" />
            </SelectTrigger>
            <SelectContent>
              {menuConfigs.map((menu) => (
                <SelectItem key={menu.id} value={menu.id}>
                  {menu.menu_name} ({menu.slots?.length || 0} slots)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inventory Preview */}
          <div className="lg:col-span-2">
            <MinecraftInventory
              slots={menuConfig?.slots || []}
              onSlotClick={handleSlotClick}
              selectedSlot={selectedSlot}
              title={`${menuConfig?.menu_name || "Menu"} Preview`}
              showSlotNumbers={showSlotNumbers}
            />
              selectedSlot={selectedSlot}
              title="Profiel Menu Preview"
              showSlotNumbers={showSlotNumbers}
            />

            {/* Legend */}
            <div className="mc-card mt-4">
              <h4 className="font-['Chivo'] font-bold text-sm mb-3">Legenda</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[#1a1a1a] border border-[#2A2A2A]"></div>
                  <span>Zwart Panel</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[#f0f0f0] border border-[#2A2A2A]"></div>
                  <span>Wit Panel</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[#b02e26] border border-[#2A2A2A]"></div>
                  <span>Rood (PVP)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[#5e7c16] border border-[#2A2A2A]"></div>
                  <span>Groen</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[#f9801d] border border-[#2A2A2A]"></div>
                  <span>Oranje (Grinding)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">👤</span>
                  <span>Speler Skull</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">⚔️</span>
                  <span>Enemy Kingdoms</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">🛡️</span>
                  <span>Ally Kingdoms</span>
                </div>
              </div>
            </div>
          </div>

          {/* Slot Editor */}
          <div>
            {showBulkEditor ? (
              <BulkSlotEditor
                slots={menuConfig?.slots || []}
                onBulkUpdate={handleBulkUpdate}
                onClose={() => setShowBulkEditor(false)}
              />
            ) : selectedSlot !== null ? (
              <SlotEditor
                slot={selectedSlot}
                slotData={selectedSlotData}
                onSave={handleSlotSave}
                onCancel={() => {
                  setSelectedSlot(null);
                  setSelectedSlotData(null);
                }}
              />
            ) : (
              <div className="mc-card">
                <div className="text-center py-8 text-[#888888]">
                  <p className="mb-2">Klik op een slot om te bewerken</p>
                  <p className="text-xs">
                    Of gebruik "Bulk Edit" voor meerdere slots tegelijk
                  </p>
                </div>
              </div>
            )}

            {/* Menu Info */}
            <div className="mc-card mt-4">
              <h4 className="font-['Chivo'] font-bold text-sm mb-3">Menu Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Menu Naam:</span>
                  <span>{menuConfig?.menu_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Titel:</span>
                  <span>{menuConfig?.title?.replace(/&[0-9a-f]/g, "")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Grootte:</span>
                  <span>{menuConfig?.size} slots</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Geconfigureerde Slots:</span>
                  <span>{menuConfig?.slots?.length || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfileMenu;

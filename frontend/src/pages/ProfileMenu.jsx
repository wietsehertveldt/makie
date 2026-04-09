import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import MinecraftInventory from "@/components/MinecraftInventory";
import SlotEditor from "@/components/SlotEditor";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Save, RefreshCw, Eye, EyeOff } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProfileMenu = () => {
  const [menuConfig, setMenuConfig] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedSlotData, setSelectedSlotData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSlotNumbers, setShowSlotNumbers] = useState(false);

  useEffect(() => {
    fetchMenuConfig();
  }, []);

  const fetchMenuConfig = async () => {
    try {
      const response = await axios.get(`${API}/menu-configs`);
      const profileMenu = response.data.find(m => m.menu_name === "profile");
      
      if (profileMenu) {
        setMenuConfig(profileMenu);
      } else {
        // Seed default menus if not exists
        await axios.post(`${API}/seed/default-menus`);
        const refreshed = await axios.get(`${API}/menu-configs`);
        const seededProfile = refreshed.data.find(m => m.menu_name === "profile");
        setMenuConfig(seededProfile);
      }
    } catch (error) {
      console.error("Error fetching menu config:", error);
      toast.error("Kon menu configuratie niet laden");
    } finally {
      setLoading(false);
    }
  };

  const handleSlotClick = (slot, slotData) => {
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
      toast.success("Menu configuratie opgeslagen!");
    } catch (error) {
      console.error("Error saving menu:", error);
      toast.error("Kon menu niet opslaan");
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
              Profiel Menu
            </h1>
            <p className="text-[#888888] mt-1">
              Configureer het /profile menu layout
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowSlotNumbers(!showSlotNumbers)}
              data-testid="toggle-slot-numbers-btn"
            >
              {showSlotNumbers ? <EyeOff size={16} /> : <Eye size={16} />}
              <span className="ml-2">Slot Nummers</span>
            </Button>
            <Button
              variant="outline"
              onClick={fetchMenuConfig}
              data-testid="refresh-menu-btn"
            >
              <RefreshCw size={16} />
              <span className="ml-2">Vernieuwen</span>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inventory Preview */}
          <div className="lg:col-span-2">
            <MinecraftInventory
              slots={menuConfig?.slots || []}
              onSlotClick={handleSlotClick}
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
            {selectedSlot !== null ? (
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
                    Elk slot kan een materiaal, naam, lore en commands hebben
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

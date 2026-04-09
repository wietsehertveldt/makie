import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Package, ChevronLeft, ChevronRight, Gift } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const LootPage = () => {
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [loot, setLoot] = useState({ items: [], page: 1, total_pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchPlayers();
  }, []);

  useEffect(() => {
    if (selectedPlayer) {
      fetchLoot(selectedPlayer.id, currentPage);
    }
  }, [selectedPlayer, currentPage]);

  const fetchPlayers = async () => {
    try {
      const response = await axios.get(`${API}/players`);
      setPlayers(response.data);
      if (response.data.length > 0) {
        setSelectedPlayer(response.data[0]);
      }
    } catch (error) {
      console.error("Error fetching players:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLoot = async (playerId, page) => {
    try {
      const response = await axios.get(`${API}/loot/player/${playerId}?page=${page}`);
      setLoot(response.data);
    } catch (error) {
      console.error("Error fetching loot:", error);
    }
  };

  const handleClaim = async (lootId) => {
    try {
      await axios.put(`${API}/loot/${lootId}/claim`);
      toast.success("Loot geclaimd!");
      if (selectedPlayer) {
        fetchLoot(selectedPlayer.id, currentPage);
      }
    } catch (error) {
      toast.error("Kon loot niet claimen");
    }
  };

  // Render loot slots (21 per page - 3 rows x 7 columns)
  const renderLootGrid = () => {
    const slots = [];
    const items = loot.items || [];

    for (let i = 0; i < 21; i++) {
      const item = items[i];
      slots.push(
        <div
          key={i}
          className={`
            aspect-square bg-[#121212] border border-[#2A2A2A] 
            flex items-center justify-center cursor-pointer
            hover:bg-[#1A1A1A] transition-colors
            ${item ? "border-[#FFCC00]" : ""}
          `}
          onClick={() => item && handleClaim(item.id)}
          data-testid={`loot-slot-${i}`}
        >
          {item ? (
            <div className="text-center p-1">
              <Gift size={24} className="text-[#FFCC00] mx-auto" />
              <p className="text-[10px] text-[#888888] mt-1 truncate max-w-full">
                {item.item_name}
              </p>
            </div>
          ) : null}
        </div>
      );
    }

    return slots;
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="loot-page">
        <div className="mb-6">
          <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
            Loot Systeem
          </h1>
          <p className="text-[#888888] mt-1">
            Bekijk en beheer speler loot van seasons en competities
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Player Selection */}
          <div className="lg:col-span-1">
            <div className="mc-card">
              <h3 className="font-['Chivo'] font-bold text-sm mb-3">Selecteer Speler</h3>
              <div className="space-y-1 max-h-[400px] overflow-y-auto">
                {players.map((player) => (
                  <button
                    key={player.id}
                    onClick={() => {
                      setSelectedPlayer(player);
                      setCurrentPage(1);
                    }}
                    className={`
                      w-full text-left p-2 text-sm
                      ${selectedPlayer?.id === player.id 
                        ? "bg-[#002FA7] text-white" 
                        : "hover:bg-[#1A1A1A]"
                      }
                    `}
                    data-testid={`select-player-${player.id}`}
                  >
                    {player.player_name}
                  </button>
                ))}
                {players.length === 0 && (
                  <p className="text-[#888888] text-sm text-center py-4">
                    Geen spelers gevonden
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Loot Grid */}
          <div className="lg:col-span-3">
            <div className="mc-card">
              <div className="mc-card-header flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Package size={20} />
                  <h3 className="font-['Chivo'] font-bold">
                    Loot - {selectedPlayer?.player_name || "Geen speler"}
                  </h3>
                </div>
                <span className="text-sm text-[#888888]">
                  {loot.total} items
                </span>
              </div>

              {/* Loot Grid */}
              <div className="grid grid-cols-7 gap-1 p-3 bg-[#050505] border border-[#2A2A2A]">
                {renderLootGrid()}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#2A2A2A]">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  data-testid="prev-page-btn"
                >
                  <ChevronLeft size={16} />
                  <span className="ml-1">Vorige</span>
                </Button>

                <span className="text-sm text-[#888888]">
                  Pagina {currentPage} van {loot.total_pages || 1}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(loot.total_pages, p + 1))}
                  disabled={currentPage >= loot.total_pages}
                  data-testid="next-page-btn"
                >
                  <span className="mr-1">Volgende</span>
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>

            {/* Loot Info */}
            <div className="mc-card mt-4">
              <h4 className="font-['Chivo'] font-bold text-sm mb-2">Loot Menu Info</h4>
              <p className="text-sm text-[#888888]">
                Spelers ontvangen loot van:
              </p>
              <ul className="text-sm text-[#888888] list-disc list-inside mt-2">
                <li>Season Pass level beloningen</li>
                <li>Competitie winsten</li>
                <li>Quest voltooiingen</li>
              </ul>
              <p className="text-sm text-[#FFCC00] mt-2">
                Klik op een item om te claimen
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LootPage;

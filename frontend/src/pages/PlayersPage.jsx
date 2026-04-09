import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Users, Trash2, AlertTriangle, Award } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RANKS = ["Burger", "Ridder", "Baron", "Graaf", "Hertog", "Prins", "Koning"];

export const PlayersPage = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [newPlayer, setNewPlayer] = useState({
    player_name: "",
    kingdom_name: "",
    kingdom_rank: "Burger",
  });

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await axios.get(`${API}/players`);
      setPlayers(response.data);
    } catch (error) {
      console.error("Error fetching players:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await axios.post(`${API}/players`, newPlayer);
      toast.success("Speler aangemaakt!");
      setIsCreateOpen(false);
      setNewPlayer({ player_name: "", kingdom_name: "", kingdom_rank: "Burger" });
      fetchPlayers();
    } catch (error) {
      console.error("Error creating player:", error);
      toast.error("Kon speler niet aanmaken");
    }
  };

  const handleToggleYellowCard = async (player) => {
    try {
      const newValue = !player.stats?.yellow_card;
      await axios.put(`${API}/players/${player.id}/yellow-card?yellow_card=${newValue}`);
      toast.success(`Gele kaart ${newValue ? "gegeven" : "verwijderd"}!`);
      fetchPlayers();
    } catch (error) {
      toast.error("Kon gele kaart niet wijzigen");
    }
  };

  const handleUpdatePlayer = async () => {
    if (!selectedPlayer) return;
    try {
      await axios.put(`${API}/players/${selectedPlayer.id}`, {
        kingdom_name: selectedPlayer.kingdom_name,
        kingdom_rank: selectedPlayer.kingdom_rank,
        premium_pass: selectedPlayer.premium_pass,
      });
      toast.success("Speler bijgewerkt!");
      setIsEditOpen(false);
      fetchPlayers();
    } catch (error) {
      toast.error("Kon speler niet bijwerken");
    }
  };

  const formatPlaytime = (seconds) => {
    if (!seconds) return "0 minuten";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}u ${minutes}m`;
    }
    return `${minutes} minuten`;
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="players-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              Spelers
            </h1>
            <p className="text-[#888888] mt-1">
              Beheer speler profielen, stats en gele kaarten
            </p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="create-player-btn">
                <Plus size={16} />
                <span className="ml-2">Nieuwe Speler</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#121212] border-[#2A2A2A]">
              <DialogHeader>
                <DialogTitle className="font-['Chivo']">Nieuwe Speler</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="form-group">
                  <Label className="form-label">Speler Naam</Label>
                  <Input
                    value={newPlayer.player_name}
                    onChange={(e) => setNewPlayer({ ...newPlayer, player_name: e.target.value })}
                    placeholder="Steve"
                    data-testid="player-name-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Kingdom Naam</Label>
                  <Input
                    value={newPlayer.kingdom_name}
                    onChange={(e) => setNewPlayer({ ...newPlayer, kingdom_name: e.target.value })}
                    placeholder="Zera"
                    data-testid="player-kingdom-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Kingdom Rank</Label>
                  <select
                    value={newPlayer.kingdom_rank}
                    onChange={(e) => setNewPlayer({ ...newPlayer, kingdom_rank: e.target.value })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] p-2"
                    data-testid="player-rank-select"
                  >
                    {RANKS.map((rank) => (
                      <option key={rank} value={rank}>{rank}</option>
                    ))}
                  </select>
                </div>

                <Button 
                  onClick={handleCreate} 
                  className="btn-primary w-full"
                  data-testid="submit-player-btn"
                >
                  Speler Aanmaken
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Players Table */}
        <div className="mc-card">
          <table className="mc-table">
            <thead>
              <tr>
                <th>Speler</th>
                <th>Kingdom</th>
                <th>Rank</th>
                <th>K/D</th>
                <th>Speeltijd</th>
                <th>Season Level</th>
                <th>Gele Kaart</th>
                <th>Premium</th>
                <th>Acties</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center text-[#888888] py-8">
                    Laden...
                  </td>
                </tr>
              ) : players.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-[#888888] py-8">
                    Geen spelers gevonden
                  </td>
                </tr>
              ) : (
                players.map((player) => (
                  <tr key={player.id} data-testid={`player-row-${player.id}`}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[#1A1A1A] flex items-center justify-center">
                          <Users size={16} className="text-[#888888]" />
                        </div>
                        <span className="font-medium">{player.player_name}</span>
                      </div>
                    </td>
                    <td className="text-[#FFCC00]">{player.kingdom_name || "-"}</td>
                    <td>{player.kingdom_rank}</td>
                    <td>
                      <span className="text-[#00FF66]">{player.stats?.kills || 0}</span>
                      <span className="text-[#888888]">/</span>
                      <span className="text-[#FF3333]">{player.stats?.deaths || 0}</span>
                    </td>
                    <td className="text-[#888888]">
                      {formatPlaytime(player.stats?.playtime_seconds)}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Award size={14} className="text-[#002FA7]" />
                        <span>Lvl {player.season_level || 1}</span>
                      </div>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleYellowCard(player)}
                        className={`p-1 ${player.stats?.yellow_card ? "text-[#FFCC00]" : "text-[#888888]"}`}
                        data-testid={`yellow-card-${player.id}`}
                      >
                        <AlertTriangle size={18} fill={player.stats?.yellow_card ? "#FFCC00" : "none"} />
                      </button>
                    </td>
                    <td>
                      {player.premium_pass ? (
                        <span className="badge badge-warning">PREMIUM</span>
                      ) : (
                        <span className="text-[#888888]">-</span>
                      )}
                    </td>
                    <td>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedPlayer(player);
                          setIsEditOpen(true);
                        }}
                        data-testid={`edit-player-${player.id}`}
                      >
                        Bewerken
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="bg-[#121212] border-[#2A2A2A]">
            <DialogHeader>
              <DialogTitle className="font-['Chivo']">
                Speler Bewerken - {selectedPlayer?.player_name}
              </DialogTitle>
            </DialogHeader>
            {selectedPlayer && (
              <div className="space-y-4 mt-4">
                <div className="form-group">
                  <Label className="form-label">Kingdom Naam</Label>
                  <Input
                    value={selectedPlayer.kingdom_name || ""}
                    onChange={(e) => setSelectedPlayer({ ...selectedPlayer, kingdom_name: e.target.value })}
                    data-testid="edit-kingdom-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Kingdom Rank</Label>
                  <select
                    value={selectedPlayer.kingdom_rank}
                    onChange={(e) => setSelectedPlayer({ ...selectedPlayer, kingdom_rank: e.target.value })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] p-2"
                    data-testid="edit-rank-select"
                  >
                    {RANKS.map((rank) => (
                      <option key={rank} value={rank}>{rank}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="form-label">Premium Pass</Label>
                  <Switch
                    checked={selectedPlayer.premium_pass}
                    onCheckedChange={(checked) => setSelectedPlayer({ ...selectedPlayer, premium_pass: checked })}
                    data-testid="edit-premium-switch"
                  />
                </div>

                <Button 
                  onClick={handleUpdatePlayer} 
                  className="btn-primary w-full"
                  data-testid="save-player-btn"
                >
                  Opslaan
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default PlayersPage;

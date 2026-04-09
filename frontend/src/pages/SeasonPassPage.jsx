import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Plus, Sparkles, Zap, Calendar, Gift, Trash2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SEASON_NAMES = ["Lente", "Zomer", "Herfst", "Winter"];

export const SeasonPassPage = () => {
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isRewardsOpen, setIsRewardsOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [newSeason, setNewSeason] = useState({
    name: "Lente",
    start_date: "",
    end_date: "",
    xp_per_level: 1000,
    rewards: [],
  });
  const [newReward, setNewReward] = useState({
    level: 1,
    standard_rewards: "",
    premium_rewards: "",
  });

  useEffect(() => {
    fetchSeasons();
  }, []);

  const fetchSeasons = async () => {
    try {
      const response = await axios.get(`${API}/seasons`);
      setSeasons(response.data);
    } catch (error) {
      console.error("Error fetching seasons:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await axios.post(`${API}/seasons`, {
        ...newSeason,
        start_date: new Date(newSeason.start_date).toISOString(),
        end_date: new Date(newSeason.end_date).toISOString(),
      });
      toast.success("Season aangemaakt!");
      setIsCreateOpen(false);
      setNewSeason({
        name: "Lente",
        start_date: "",
        end_date: "",
        xp_per_level: 1000,
        rewards: [],
      });
      fetchSeasons();
    } catch (error) {
      console.error("Error creating season:", error);
      toast.error("Kon season niet aanmaken");
    }
  };

  const handleActivate = async (id) => {
    try {
      await axios.put(`${API}/seasons/${id}/activate`);
      toast.success("Season geactiveerd!");
      fetchSeasons();
    } catch (error) {
      toast.error("Kon season niet activeren");
    }
  };

  const handleToggleXpBoost = async (season) => {
    try {
      await axios.put(`${API}/seasons/${season.id}/xp-boost?active=${!season.xp_boost_active}`);
      toast.success(`XP Boost ${!season.xp_boost_active ? "geactiveerd" : "gedeactiveerd"}!`);
      fetchSeasons();
    } catch (error) {
      toast.error("Kon XP boost niet wijzigen");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Weet je zeker dat je dit season wilt verwijderen?")) return;
    try {
      await axios.delete(`${API}/seasons/${id}`);
      toast.success("Season verwijderd!");
      fetchSeasons();
    } catch (error) {
      toast.error("Kon season niet verwijderen");
    }
  };

  const handleAddReward = () => {
    if (!selectedSeason) return;
    
    const updatedRewards = [
      ...(selectedSeason.rewards || []),
      {
        level: parseInt(newReward.level),
        standard_rewards: newReward.standard_rewards.split(",").map(r => r.trim()).filter(Boolean),
        premium_rewards: newReward.premium_rewards.split(",").map(r => r.trim()).filter(Boolean),
      },
    ];
    
    setSelectedSeason({ ...selectedSeason, rewards: updatedRewards });
    setNewReward({ level: 1, standard_rewards: "", premium_rewards: "" });
  };

  const handleSaveRewards = async () => {
    if (!selectedSeason) return;
    try {
      await axios.put(`${API}/seasons/${selectedSeason.id}/rewards`, selectedSeason.rewards);
      toast.success("Beloningen opgeslagen!");
      setIsRewardsOpen(false);
      fetchSeasons();
    } catch (error) {
      toast.error("Kon beloningen niet opslaan");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="season-pass-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              Season Pass
            </h1>
            <p className="text-[#888888] mt-1">
              Beheer seasons, XP levels en beloningen
            </p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="create-season-btn">
                <Plus size={16} />
                <span className="ml-2">Nieuw Season</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#121212] border-[#2A2A2A]">
              <DialogHeader>
                <DialogTitle className="font-['Chivo']">Nieuw Season</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="form-group">
                  <Label className="form-label">Season Naam</Label>
                  <select
                    value={newSeason.name}
                    onChange={(e) => setNewSeason({ ...newSeason, name: e.target.value })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] p-2"
                    data-testid="season-name-select"
                  >
                    {SEASON_NAMES.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <Label className="form-label">Start Datum</Label>
                    <Input
                      type="date"
                      value={newSeason.start_date}
                      onChange={(e) => setNewSeason({ ...newSeason, start_date: e.target.value })}
                      data-testid="season-start-date"
                    />
                  </div>
                  <div className="form-group">
                    <Label className="form-label">Eind Datum</Label>
                    <Input
                      type="date"
                      value={newSeason.end_date}
                      onChange={(e) => setNewSeason({ ...newSeason, end_date: e.target.value })}
                      data-testid="season-end-date"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <Label className="form-label">XP Per Level</Label>
                  <Input
                    type="number"
                    value={newSeason.xp_per_level}
                    onChange={(e) => setNewSeason({ ...newSeason, xp_per_level: parseInt(e.target.value) })}
                    data-testid="season-xp-per-level"
                  />
                </div>

                <Button 
                  onClick={handleCreate} 
                  className="btn-primary w-full"
                  data-testid="submit-season-btn"
                >
                  Season Aanmaken
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Seasons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <div className="mc-card col-span-full text-center py-8 text-[#888888]">
              Laden...
            </div>
          ) : seasons.length === 0 ? (
            <div className="mc-card col-span-full text-center py-8 text-[#888888]">
              Geen seasons gevonden. Maak een nieuw season aan.
            </div>
          ) : (
            seasons.map((season) => (
              <div 
                key={season.id} 
                className={`mc-card ${season.active ? "border-l-4 border-l-[#00FF66]" : ""}`}
                data-testid={`season-${season.id}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Sparkles 
                      size={24} 
                      className={season.active ? "text-[#00FF66]" : "text-[#888888]"} 
                    />
                    <div>
                      <h3 className="font-['Chivo'] font-bold text-lg">{season.name}</h3>
                      {season.active && (
                        <span className="badge badge-success">ACTIEF</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(season.id)}
                    className="text-[#FF3333]"
                    data-testid={`delete-season-${season.id}`}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-[#888888]" />
                    <span className="text-[#888888]">
                      {formatDate(season.start_date)} - {formatDate(season.end_date)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Gift size={14} className="text-[#888888]" />
                    <span className="text-[#888888]">
                      {season.rewards?.length || 0} level beloningen
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[#888888]">XP per level:</span>
                    <span>{season.xp_per_level}</span>
                  </div>

                  {/* XP Boost Toggle */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#2A2A2A]">
                    <div className="flex items-center gap-2">
                      <Zap size={14} className={season.xp_boost_active ? "text-[#FFCC00]" : "text-[#888888]"} />
                      <span className={season.xp_boost_active ? "text-[#FFCC00]" : ""}>
                        2x XP Boost
                      </span>
                    </div>
                    <Switch
                      checked={season.xp_boost_active}
                      onCheckedChange={() => handleToggleXpBoost(season)}
                      disabled={!season.active}
                      data-testid={`xp-boost-toggle-${season.id}`}
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-[#2A2A2A]">
                  {!season.active && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleActivate(season.id)}
                      className="flex-1"
                      data-testid={`activate-season-${season.id}`}
                    >
                      Activeren
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedSeason(season);
                      setIsRewardsOpen(true);
                    }}
                    className="flex-1"
                    data-testid={`edit-rewards-${season.id}`}
                  >
                    Beloningen
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Rewards Dialog */}
        <Dialog open={isRewardsOpen} onOpenChange={setIsRewardsOpen}>
          <DialogContent className="bg-[#121212] border-[#2A2A2A] max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-['Chivo']">
                Beloningen - {selectedSeason?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4">
              {/* Add Reward Form */}
              <div className="mc-card mb-4">
                <h4 className="font-bold text-sm mb-3">Nieuwe Beloning Toevoegen</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="form-label text-xs">Level</Label>
                    <Input
                      type="number"
                      value={newReward.level}
                      onChange={(e) => setNewReward({ ...newReward, level: e.target.value })}
                      min={1}
                      data-testid="reward-level-input"
                    />
                  </div>
                  <div>
                    <Label className="form-label text-xs">Standard Rewards</Label>
                    <Input
                      value={newReward.standard_rewards}
                      onChange={(e) => setNewReward({ ...newReward, standard_rewards: e.target.value })}
                      placeholder="item1, item2"
                      data-testid="standard-rewards-input"
                    />
                  </div>
                  <div>
                    <Label className="form-label text-xs">Premium Rewards</Label>
                    <Input
                      value={newReward.premium_rewards}
                      onChange={(e) => setNewReward({ ...newReward, premium_rewards: e.target.value })}
                      placeholder="item1, item2"
                      data-testid="premium-rewards-input"
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleAddReward} 
                  variant="outline" 
                  className="mt-3"
                  data-testid="add-reward-btn"
                >
                  Toevoegen
                </Button>
              </div>

              {/* Rewards List */}
              <div className="max-h-[300px] overflow-y-auto">
                <table className="mc-table">
                  <thead>
                    <tr>
                      <th>Level</th>
                      <th>Standard Pass</th>
                      <th>Premium Pass</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedSeason?.rewards || [])
                      .sort((a, b) => a.level - b.level)
                      .map((reward, idx) => (
                        <tr key={idx}>
                          <td className="font-bold">{reward.level}</td>
                          <td className="text-[#888888] text-xs">
                            {reward.standard_rewards?.join(", ") || "-"}
                          </td>
                          <td className="text-[#FFCC00] text-xs">
                            {reward.premium_rewards?.join(", ") || "-"}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <Button 
                onClick={handleSaveRewards} 
                className="btn-primary w-full mt-4"
                data-testid="save-rewards-btn"
              >
                Beloningen Opslaan
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default SeasonPassPage;

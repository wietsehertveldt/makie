import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Play, Square, Trash2, Trophy, Clock } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CATEGORIES = [
  { value: "pvp", label: "PVP", color: "#FF3333" },
  { value: "grinding", label: "Grinding", color: "#F9801D" },
  { value: "other", label: "Categorie 3", color: "#5E7C16" },
];

const STAT_TYPES = {
  pvp: [
    { value: "damage_dealt", label: "Damage Dealt" },
    { value: "arrows_hit", label: "Arrows Hit" },
    { value: "damage_absorbed", label: "Damage Absorbed" },
    { value: "players_killed", label: "Players Killed" },
  ],
  grinding: [
    { value: "ores_mined", label: "Ores Mined" },
    { value: "fishing_caught", label: "Fish Caught" },
    { value: "interact_enchanting_table", label: "Enchanting Table Uses" },
    { value: "wood_chopped", label: "Wood Chopped" },
    { value: "cows_killed", label: "Cows Killed" },
    { value: "sheep_killed", label: "Sheep Killed" },
    { value: "skeletons_killed", label: "Skeletons Killed" },
    { value: "zombies_killed", label: "Zombies Killed" },
    { value: "cakes_made", label: "Cakes Made" },
  ],
  other: [
    { value: "custom_1", label: "Custom Stat 1" },
    { value: "custom_2", label: "Custom Stat 2" },
  ],
};

const CountdownTimer = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(endTime).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft("Afgelopen");
        clearInterval(timer);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${days}d ${hours}u ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  return <span className="countdown">{timeLeft}</span>;
};

export const CompetitionsPage = () => {
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCompetition, setNewCompetition] = useState({
    name: "",
    category: "pvp",
    stat_type: "damage_dealt",
    min_score: 15,
    duration_hours: 24,
    rewards: [
      { place: 1, items: ["Eerste plaats medaille", "64 Diamonds"] },
      { place: 2, items: ["Tweede plaats medaille", "32 Diamonds"] },
      { place: 3, items: ["Derde plaats medaille", "16 Diamonds"] },
      { place: 4, items: ["Deelname beloning", "8 Diamonds"] },
    ],
  });
  const [rewardInput, setRewardInput] = useState({ place: 1, items: "" });

  useEffect(() => {
    fetchCompetitions();
  }, []);

  const fetchCompetitions = async () => {
    try {
      const response = await axios.get(`${API}/competitions`);
      setCompetitions(response.data);
    } catch (error) {
      console.error("Error fetching competitions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await axios.post(`${API}/competitions`, newCompetition);
      toast.success("Competitie aangemaakt!");
      setIsCreateOpen(false);
      setNewCompetition({
        name: "",
        category: "pvp",
        stat_type: "damage_dealt",
        min_score: 15,
        duration_hours: 24,
        rewards: [],
      });
      fetchCompetitions();
    } catch (error) {
      console.error("Error creating competition:", error);
      toast.error("Kon competitie niet aanmaken");
    }
  };

  const handleStart = async (id) => {
    try {
      await axios.put(`${API}/competitions/${id}/start`);
      toast.success("Competitie gestart!");
      fetchCompetitions();
    } catch (error) {
      toast.error("Kon competitie niet starten");
    }
  };

  const handleStop = async (id) => {
    try {
      await axios.put(`${API}/competitions/${id}/stop`);
      toast.success("Competitie gestopt!");
      fetchCompetitions();
    } catch (error) {
      toast.error("Kon competitie niet stoppen");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Weet je zeker dat je deze competitie wilt verwijderen?")) return;
    try {
      await axios.delete(`${API}/competitions/${id}`);
      toast.success("Competitie verwijderd!");
      fetchCompetitions();
    } catch (error) {
      toast.error("Kon competitie niet verwijderen");
    }
  };

  const getCategoryColor = (category) => {
    return CATEGORIES.find(c => c.value === category)?.color || "#888888";
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="competitions-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              Competities
            </h1>
            <p className="text-[#888888] mt-1">
              Beheer PVP, Grinding en andere competities
            </p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="create-competition-btn">
                <Plus size={16} />
                <span className="ml-2">Nieuwe Competitie</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#121212] border-[#2A2A2A]">
              <DialogHeader>
                <DialogTitle className="font-['Chivo']">Nieuwe Competitie</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="form-group">
                  <Label className="form-label">Naam</Label>
                  <Input
                    value={newCompetition.name}
                    onChange={(e) => setNewCompetition({ ...newCompetition, name: e.target.value })}
                    placeholder="Arrows Hit Challenge"
                    data-testid="competition-name-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Categorie</Label>
                  <Select
                    value={newCompetition.category}
                    onValueChange={(value) => setNewCompetition({ 
                      ...newCompetition, 
                      category: value,
                      stat_type: STAT_TYPES[value][0].value
                    })}
                  >
                    <SelectTrigger data-testid="competition-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          <span style={{ color: cat.color }}>{cat.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="form-group">
                  <Label className="form-label">Statistiek Type</Label>
                  <Select
                    value={newCompetition.stat_type}
                    onValueChange={(value) => setNewCompetition({ ...newCompetition, stat_type: value })}
                  >
                    <SelectTrigger data-testid="competition-stat-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAT_TYPES[newCompetition.category].map((stat) => (
                        <SelectItem key={stat.value} value={stat.value}>
                          {stat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <Label className="form-label">Minimum Score</Label>
                    <Input
                      type="number"
                      value={newCompetition.min_score}
                      onChange={(e) => setNewCompetition({ ...newCompetition, min_score: parseInt(e.target.value) })}
                      data-testid="competition-min-score-input"
                    />
                  </div>
                  <div className="form-group">
                    <Label className="form-label">Duur (uren)</Label>
                    <Input
                      type="number"
                      value={newCompetition.duration_hours}
                      onChange={(e) => setNewCompetition({ ...newCompetition, duration_hours: parseInt(e.target.value) })}
                      data-testid="competition-duration-input"
                    />
                  </div>
                </div>

                {/* Rewards Section */}
                <div className="form-group">
                  <Label className="form-label">Beloningen</Label>
                  <div className="bg-[#0a0a0a] p-3 border border-[#2A2A2A] max-h-[150px] overflow-y-auto">
                    {newCompetition.rewards.map((r, idx) => (
                      <div key={idx} className="flex items-center justify-between py-1 border-b border-[#2A2A2A] last:border-0">
                        <span className="text-xs">
                          <span className="text-[#FFCC00]">#{r.place}</span>: {r.items.join(", ")}
                        </span>
                        <button 
                          onClick={() => setNewCompetition({
                            ...newCompetition,
                            rewards: newCompetition.rewards.filter((_, i) => i !== idx)
                          })}
                          className="text-[#FF3333] text-xs"
                        >
                          x
                        </button>
                      </div>
                    ))}
                    {newCompetition.rewards.length === 0 && (
                      <p className="text-xs text-[#888888]">Geen beloningen toegevoegd</p>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <Input
                      type="number"
                      min={1}
                      placeholder="Plek"
                      value={rewardInput.place}
                      onChange={(e) => setRewardInput({ ...rewardInput, place: parseInt(e.target.value) || 1 })}
                      className="text-xs"
                    />
                    <Input
                      placeholder="Items (komma)"
                      value={rewardInput.items}
                      onChange={(e) => setRewardInput({ ...rewardInput, items: e.target.value })}
                      className="text-xs col-span-2"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2 w-full"
                    onClick={() => {
                      if (rewardInput.items) {
                        setNewCompetition({
                          ...newCompetition,
                          rewards: [...newCompetition.rewards, {
                            place: rewardInput.place,
                            items: rewardInput.items.split(",").map(i => i.trim()).filter(Boolean)
                          }].sort((a, b) => a.place - b.place)
                        });
                        setRewardInput({ place: 1, items: "" });
                      }
                    }}
                  >
                    Beloning Toevoegen
                  </Button>
                </div>

                <Button 
                  onClick={handleCreate} 
                  className="btn-primary w-full"
                  data-testid="submit-competition-btn"
                >
                  Competitie Aanmaken
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Active Competitions */}
        <div className="mb-8">
          <h2 className="text-xl font-bold font-['Chivo'] mb-4">Actieve Competities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {competitions.filter(c => c.active).length === 0 ? (
              <div className="mc-card col-span-full text-center py-8 text-[#888888]">
                Geen actieve competities
              </div>
            ) : (
              competitions.filter(c => c.active).map((comp) => (
                <div 
                  key={comp.id} 
                  className="mc-card competition-active"
                  style={{ borderLeftColor: getCategoryColor(comp.category), borderLeftWidth: "4px" }}
                  data-testid={`competition-${comp.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-['Chivo'] font-bold">{comp.name}</h3>
                      <p className="text-xs text-[#888888]">{comp.stat_type.replace(/_/g, " ")}</p>
                    </div>
                    <span 
                      className="badge"
                      style={{ background: getCategoryColor(comp.category) }}
                    >
                      {comp.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-3 text-sm">
                    <Clock size={14} className="text-[#FFCC00]" />
                    <CountdownTimer endTime={comp.end_time} />
                  </div>

                  <div className="text-xs text-[#888888] mb-3">
                    <p>Min. Score: {comp.min_score}</p>
                    <p>Deelnemers: {Object.keys(comp.leaderboard || {}).length}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStop(comp.id)}
                      className="flex-1"
                      data-testid={`stop-competition-${comp.id}`}
                    >
                      <Square size={14} />
                      <span className="ml-1">Stop</span>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Inactive Competitions */}
        <div>
          <h2 className="text-xl font-bold font-['Chivo'] mb-4">Inactieve Competities</h2>
          <div className="mc-card">
            <table className="mc-table">
              <thead>
                <tr>
                  <th>Naam</th>
                  <th>Categorie</th>
                  <th>Type</th>
                  <th>Min. Score</th>
                  <th>Acties</th>
                </tr>
              </thead>
              <tbody>
                {competitions.filter(c => !c.active).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-[#888888] py-8">
                      Geen inactieve competities
                    </td>
                  </tr>
                ) : (
                  competitions.filter(c => !c.active).map((comp) => (
                    <tr key={comp.id} data-testid={`inactive-competition-${comp.id}`}>
                      <td className="font-medium">{comp.name}</td>
                      <td>
                        <span 
                          className="badge"
                          style={{ background: getCategoryColor(comp.category) }}
                        >
                          {comp.category}
                        </span>
                      </td>
                      <td className="text-[#888888]">{comp.stat_type.replace(/_/g, " ")}</td>
                      <td>{comp.min_score}</td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStart(comp.id)}
                            data-testid={`start-competition-${comp.id}`}
                          >
                            <Play size={14} />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(comp.id)}
                            className="text-[#FF3333]"
                            data-testid={`delete-competition-${comp.id}`}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CompetitionsPage;

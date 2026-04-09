import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, ScrollText, CheckCircle, Circle, Trash2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const QuestsPage = () => {
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newQuest, setNewQuest] = useState({
    name: "",
    description: "",
    rewards: "",
  });

  useEffect(() => {
    fetchQuests();
  }, []);

  const fetchQuests = async () => {
    try {
      const response = await axios.get(`${API}/quests`);
      setQuests(response.data);
    } catch (error) {
      console.error("Error fetching quests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await axios.post(`${API}/quests`, {
        name: newQuest.name,
        description: newQuest.description,
        rewards: newQuest.rewards.split(",").map(r => r.trim()).filter(Boolean),
      });
      toast.success("Quest aangemaakt!");
      setIsCreateOpen(false);
      setNewQuest({ name: "", description: "", rewards: "" });
      fetchQuests();
    } catch (error) {
      console.error("Error creating quest:", error);
      toast.error("Kon quest niet aanmaken");
    }
  };

  const handleToggle = async (quest) => {
    try {
      await axios.put(`${API}/quests/${quest.id}/toggle?active=${!quest.active}`);
      toast.success(`Quest ${!quest.active ? "geactiveerd" : "gedeactiveerd"}!`);
      fetchQuests();
    } catch (error) {
      toast.error("Kon quest niet wijzigen");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Weet je zeker dat je deze quest wilt verwijderen?")) return;
    try {
      await axios.delete(`${API}/quests/${id}`);
      toast.success("Quest verwijderd!");
      fetchQuests();
    } catch (error) {
      toast.error("Kon quest niet verwijderen");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="quests-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              World Quests
            </h1>
            <p className="text-[#888888] mt-1">
              Beheer quests die spelers kunnen voltooien
            </p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="create-quest-btn">
                <Plus size={16} />
                <span className="ml-2">Nieuwe Quest</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#121212] border-[#2A2A2A]">
              <DialogHeader>
                <DialogTitle className="font-['Chivo']">Nieuwe Quest</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="form-group">
                  <Label className="form-label">Quest Naam</Label>
                  <Input
                    value={newQuest.name}
                    onChange={(e) => setNewQuest({ ...newQuest, name: e.target.value })}
                    placeholder="De Verloren Schat"
                    data-testid="quest-name-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Beschrijving</Label>
                  <Textarea
                    value={newQuest.description}
                    onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
                    placeholder="Vind de verloren schat in de oude mijn..."
                    rows={3}
                    data-testid="quest-description-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Beloningen (komma gescheiden)</Label>
                  <Input
                    value={newQuest.rewards}
                    onChange={(e) => setNewQuest({ ...newQuest, rewards: e.target.value })}
                    placeholder="64 diamonds, Iron Sword, 1000 XP"
                    data-testid="quest-rewards-input"
                  />
                </div>

                <Button 
                  onClick={handleCreate} 
                  className="btn-primary w-full"
                  data-testid="submit-quest-btn"
                >
                  Quest Aanmaken
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Quest Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="mc-card col-span-full text-center py-8 text-[#888888]">
              Laden...
            </div>
          ) : quests.length === 0 ? (
            <div className="mc-card col-span-full text-center py-8 text-[#888888]">
              Geen quests gevonden. Maak een nieuwe quest aan.
            </div>
          ) : (
            quests.map((quest) => (
              <div 
                key={quest.id} 
                className={`mc-card ${quest.active ? "border-l-4 border-l-[#f38baa]" : "opacity-60"}`}
                data-testid={`quest-${quest.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ScrollText size={20} className={quest.active ? "text-[#f38baa]" : "text-[#888888]"} />
                    <h3 className="font-['Chivo'] font-bold">{quest.name}</h3>
                  </div>
                  <button
                    onClick={() => handleToggle(quest)}
                    className="p-1"
                    data-testid={`toggle-quest-${quest.id}`}
                  >
                    {quest.active ? (
                      <CheckCircle size={20} className="text-[#00FF66]" />
                    ) : (
                      <Circle size={20} className="text-[#888888]" />
                    )}
                  </button>
                </div>

                <p className="text-sm text-[#888888] mb-3">
                  {quest.description || "Geen beschrijving"}
                </p>

                {quest.rewards && quest.rewards.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-[#888888] uppercase tracking-wider mb-1">Beloningen:</p>
                    <div className="flex flex-wrap gap-1">
                      {quest.rewards.map((reward, idx) => (
                        <span key={idx} className="badge badge-info text-xs">
                          {reward}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-3 border-t border-[#2A2A2A]">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(quest.id)}
                    className="text-[#FF3333]"
                    data-testid={`delete-quest-${quest.id}`}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quest Menu Preview Info */}
        <div className="mc-card mt-8">
          <h3 className="font-['Chivo'] font-bold mb-3">World Quest Menu Info</h3>
          <p className="text-sm text-[#888888] mb-3">
            In het profiel menu onder "World Quests" zien spelers:
          </p>
          <ul className="text-sm text-[#888888] list-disc list-inside space-y-1">
            <li>Roze panels voor actieve quests</li>
            <li>Groene panels voor voltooide quests</li>
            <li>Quest naam en status bij hover</li>
            <li>Barrier item om terug naar profiel te gaan</li>
          </ul>
        </div>
      </main>
    </div>
  );
};

export default QuestsPage;

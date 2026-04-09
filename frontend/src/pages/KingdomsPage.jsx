import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Crown, Trash2, Swords, Users, Shield } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RELATION_TYPES = [
  { value: "enemy", label: "Enemy/Hostile", color: "#FF3333", icon: Swords },
  { value: "neutral", label: "Neutral", color: "#FFCC00", icon: Users },
  { value: "ally", label: "Ally/Friends", color: "#00FF66", icon: Shield },
];

export const KingdomsPage = () => {
  const [kingdoms, setKingdoms] = useState([]);
  const [relations, setRelations] = useState({});
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isRelationOpen, setIsRelationOpen] = useState(false);
  const [selectedKingdom, setSelectedKingdom] = useState(null);
  const [newKingdom, setNewKingdom] = useState({
    name: "",
    owner: "",
  });
  const [newRelation, setNewRelation] = useState({
    kingdom_to: "",
    relation_type: "neutral",
  });

  useEffect(() => {
    fetchKingdoms();
  }, []);

  const fetchKingdoms = async () => {
    try {
      const response = await axios.get(`${API}/kingdoms`);
      setKingdoms(response.data);
      
      // Fetch relations for each kingdom
      const relationsMap = {};
      for (const kingdom of response.data) {
        try {
          const relResponse = await axios.get(`${API}/kingdom-relations/${kingdom.name}`);
          relationsMap[kingdom.name] = relResponse.data;
        } catch (e) {
          relationsMap[kingdom.name] = { enemy: [], neutral: [], ally: [] };
        }
      }
      setRelations(relationsMap);
    } catch (error) {
      console.error("Error fetching kingdoms:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await axios.post(`${API}/kingdoms`, newKingdom);
      toast.success("Kingdom aangemaakt!");
      setIsCreateOpen(false);
      setNewKingdom({ name: "", owner: "" });
      fetchKingdoms();
    } catch (error) {
      console.error("Error creating kingdom:", error);
      toast.error("Kon kingdom niet aanmaken");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Weet je zeker dat je dit kingdom wilt verwijderen?")) return;
    try {
      await axios.delete(`${API}/kingdoms/${id}`);
      toast.success("Kingdom verwijderd!");
      fetchKingdoms();
    } catch (error) {
      toast.error("Kon kingdom niet verwijderen");
    }
  };

  const handleCreateRelation = async () => {
    if (!selectedKingdom || !newRelation.kingdom_to) return;
    try {
      await axios.post(`${API}/kingdom-relations`, {
        kingdom_from: selectedKingdom.name,
        kingdom_to: newRelation.kingdom_to,
        relation_type: newRelation.relation_type,
      });
      toast.success("Relatie aangemaakt!");
      setIsRelationOpen(false);
      setNewRelation({ kingdom_to: "", relation_type: "neutral" });
      fetchKingdoms();
    } catch (error) {
      toast.error("Kon relatie niet aanmaken");
    }
  };

  const getRelationColor = (type) => {
    return RELATION_TYPES.find(r => r.value === type)?.color || "#888888";
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="kingdoms-page">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-black font-['Chivo'] tracking-tighter">
              Kingdoms
            </h1>
            <p className="text-[#888888] mt-1">
              Beheer kingdoms en hun onderlinge relaties (KingdomsX)
            </p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary" data-testid="create-kingdom-btn">
                <Plus size={16} />
                <span className="ml-2">Nieuw Kingdom</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#121212] border-[#2A2A2A]">
              <DialogHeader>
                <DialogTitle className="font-['Chivo']">Nieuw Kingdom</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="form-group">
                  <Label className="form-label">Kingdom Naam</Label>
                  <Input
                    value={newKingdom.name}
                    onChange={(e) => setNewKingdom({ ...newKingdom, name: e.target.value })}
                    placeholder="Zera"
                    data-testid="kingdom-name-input"
                  />
                </div>

                <div className="form-group">
                  <Label className="form-label">Eigenaar (Speler)</Label>
                  <Input
                    value={newKingdom.owner}
                    onChange={(e) => setNewKingdom({ ...newKingdom, owner: e.target.value })}
                    placeholder="Steve"
                    data-testid="kingdom-owner-input"
                  />
                </div>

                <Button 
                  onClick={handleCreate} 
                  className="btn-primary w-full"
                  data-testid="submit-kingdom-btn"
                >
                  Kingdom Aanmaken
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Kingdoms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="mc-card col-span-full text-center py-8 text-[#888888]">
              Laden...
            </div>
          ) : kingdoms.length === 0 ? (
            <div className="mc-card col-span-full text-center py-8 text-[#888888]">
              Geen kingdoms gevonden. Maak een nieuw kingdom aan.
            </div>
          ) : (
            kingdoms.map((kingdom) => {
              const kingdomRelations = relations[kingdom.name] || { enemy: [], neutral: [], ally: [] };
              
              return (
                <div 
                  key={kingdom.id} 
                  className="mc-card"
                  data-testid={`kingdom-${kingdom.id}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Crown size={24} className="text-[#FFCC00]" />
                      <div>
                        <h3 className="font-['Chivo'] font-bold text-lg">{kingdom.name}</h3>
                        <p className="text-xs text-[#888888]">Eigenaar: {kingdom.owner}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(kingdom.id)}
                      className="text-[#FF3333]"
                      data-testid={`delete-kingdom-${kingdom.id}`}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>

                  {/* Relations */}
                  <div className="space-y-3">
                    {RELATION_TYPES.map((relType) => {
                      const Icon = relType.icon;
                      const relatedKingdoms = kingdomRelations[relType.value] || [];
                      
                      return (
                        <div key={relType.value}>
                          <div className="flex items-center gap-2 mb-1">
                            <Icon size={14} style={{ color: relType.color }} />
                            <span className="text-xs text-[#888888] uppercase tracking-wider">
                              {relType.label}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {relatedKingdoms.length === 0 ? (
                              <span className="text-xs text-[#555555]">Geen</span>
                            ) : (
                              relatedKingdoms.map((k, idx) => (
                                <span 
                                  key={idx} 
                                  className="badge text-xs"
                                  style={{ background: relType.color, color: relType.value === 'neutral' ? '#000' : '#fff' }}
                                >
                                  {k}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#2A2A2A]">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedKingdom(kingdom);
                        setIsRelationOpen(true);
                      }}
                      className="w-full"
                      data-testid={`add-relation-${kingdom.id}`}
                    >
                      Relatie Toevoegen
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Relation Dialog */}
        <Dialog open={isRelationOpen} onOpenChange={setIsRelationOpen}>
          <DialogContent className="bg-[#121212] border-[#2A2A2A]">
            <DialogHeader>
              <DialogTitle className="font-['Chivo']">
                Relatie Toevoegen - {selectedKingdom?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="form-group">
                <Label className="form-label">Kingdom</Label>
                <Select
                  value={newRelation.kingdom_to}
                  onValueChange={(value) => setNewRelation({ ...newRelation, kingdom_to: value })}
                >
                  <SelectTrigger data-testid="relation-kingdom-select">
                    <SelectValue placeholder="Selecteer kingdom" />
                  </SelectTrigger>
                  <SelectContent>
                    {kingdoms
                      .filter(k => k.name !== selectedKingdom?.name)
                      .map((k) => (
                        <SelectItem key={k.id} value={k.name}>
                          {k.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="form-group">
                <Label className="form-label">Relatie Type</Label>
                <Select
                  value={newRelation.relation_type}
                  onValueChange={(value) => setNewRelation({ ...newRelation, relation_type: value })}
                >
                  <SelectTrigger data-testid="relation-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RELATION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <span style={{ color: type.color }}>{type.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleCreateRelation} 
                className="btn-primary w-full"
                data-testid="submit-relation-btn"
              >
                Relatie Toevoegen
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Info Panel */}
        <div className="mc-card mt-8">
          <h3 className="font-['Chivo'] font-bold mb-3">Kingdom Relaties in Profiel Menu</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Swords size={16} className="text-[#FF3333]" />
                <span className="font-bold">Netherite Sword</span>
              </div>
              <p className="text-[#888888]">
                Toont alle Enemy/Hostile kingdoms van de speler
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Users size={16} className="text-[#FFCC00]" />
                <span className="font-bold">Compass</span>
              </div>
              <p className="text-[#888888]">
                Toont alle Neutral kingdoms van de speler
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Shield size={16} className="text-[#00FF66]" />
                <span className="font-bold">Shield</span>
              </div>
              <p className="text-[#888888]">
                Toont alle Ally/Friends kingdoms van de speler
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default KingdomsPage;

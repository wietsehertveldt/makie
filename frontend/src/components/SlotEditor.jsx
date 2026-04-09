import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const MATERIALS = [
  "BLACK_STAINED_GLASS_PANE",
  "WHITE_STAINED_GLASS_PANE",
  "RED_STAINED_GLASS_PANE",
  "LIME_STAINED_GLASS_PANE",
  "GREEN_STAINED_GLASS_PANE",
  "ORANGE_STAINED_GLASS_PANE",
  "BLUE_STAINED_GLASS_PANE",
  "LIGHT_GRAY_STAINED_GLASS_PANE",
  "YELLOW_STAINED_GLASS_PANE",
  "PINK_STAINED_GLASS_PANE",
  "GRAY_STAINED_GLASS_PANE",
  "PLAYER_HEAD",
  "NETHERITE_SWORD",
  "COMPASS",
  "SHIELD",
  "SPAWNER",
  "WILD_ARMOR_TRIM_SMITHING_TEMPLATE",
  "SKULL_BANNER_PATTERN",
  "AMETHYST_CLUSTER",
  "CHEST",
  "SPIRE_ARMOR_TRIM_SMITHING_TEMPLATE",
  "BARRIER",
  "GOLD_NUGGET",
  "FILLED_MAP",
  "ENDER_CHEST",
  "CHEST_MINECART",
];

export const SlotEditor = ({ slot, slotData, onSave, onCancel }) => {
  const [material, setMaterial] = useState(slotData?.material || "");
  const [displayName, setDisplayName] = useState(slotData?.display_name || "");
  const [lore, setLore] = useState(slotData?.lore?.join("\n") || "");
  const [commands, setCommands] = useState(slotData?.commands?.join("\n") || "");
  const [permission, setPermission] = useState(slotData?.permission || "");

  useEffect(() => {
    setMaterial(slotData?.material || "");
    setDisplayName(slotData?.display_name || "");
    setLore(slotData?.lore?.join("\n") || "");
    setCommands(slotData?.commands?.join("\n") || "");
    setPermission(slotData?.permission || "");
  }, [slotData]);

  const handleSave = () => {
    onSave({
      slot,
      material,
      display_name: displayName,
      lore: lore.split("\n").filter(l => l.trim()),
      commands: commands.split("\n").filter(c => c.trim()),
      permission: permission || null,
    });
  };

  return (
    <div className="mc-card" data-testid="slot-editor">
      <div className="mc-card-header">
        <h3 className="font-['Chivo'] font-bold">Slot {slot} Bewerken</h3>
      </div>

      <div className="space-y-4">
        <div className="form-group">
          <Label className="form-label">Materiaal</Label>
          <Select value={material} onValueChange={setMaterial}>
            <SelectTrigger data-testid="material-select">
              <SelectValue placeholder="Selecteer materiaal" />
            </SelectTrigger>
            <SelectContent>
              {MATERIALS.map((mat) => (
                <SelectItem key={mat} value={mat}>
                  {mat.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="form-group">
          <Label className="form-label">Display Naam</Label>
          <Input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="&eVoorbeeld Naam"
            data-testid="display-name-input"
          />
          <p className="text-xs text-[#888888] mt-1">
            Gebruik &amp; voor kleuren: &amp;c=rood, &amp;e=geel, &amp;a=groen
          </p>
        </div>

        <div className="form-group">
          <Label className="form-label">Lore (per regel)</Label>
          <Textarea
            value={lore}
            onChange={(e) => setLore(e.target.value)}
            placeholder="&7Regel 1&#10;&7Regel 2"
            rows={4}
            data-testid="lore-input"
          />
        </div>

        <div className="form-group">
          <Label className="form-label">Click Commands (per regel)</Label>
          <Textarea
            value={commands}
            onChange={(e) => setCommands(e.target.value)}
            placeholder="[player] dm open menu_naam %player%&#10;[console] give %player% diamond 1&#10;[message] &aWelkom!"
            rows={3}
            data-testid="commands-input"
          />
          <p className="text-xs text-[#888888] mt-1">
            Syntax: [player], [console], [message], [close]
          </p>
        </div>

        <div className="form-group">
          <Label className="form-label">Permissie (optioneel)</Label>
          <Input
            value={permission}
            onChange={(e) => setPermission(e.target.value)}
            placeholder="minecraft.premium"
            data-testid="permission-input"
          />
        </div>

        <div className="flex gap-2 pt-4 border-t border-[#2A2A2A]">
          <Button 
            onClick={handleSave}
            className="btn-primary flex-1"
            data-testid="save-slot-btn"
          >
            Opslaan
          </Button>
          <Button 
            onClick={onCancel}
            variant="outline"
            className="flex-1"
            data-testid="cancel-slot-btn"
          >
            Annuleren
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SlotEditor;

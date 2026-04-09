import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Paintbrush, Copy, Grid3X3 } from "lucide-react";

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
  "PURPLE_STAINED_GLASS_PANE",
  "CYAN_STAINED_GLASS_PANE",
  "AIR",
];

const PATTERNS = [
  { id: "row", name: "Hele Rij", description: "Selecteer een hele rij" },
  { id: "column", name: "Hele Kolom", description: "Selecteer een hele kolom" },
  { id: "border", name: "Rand", description: "Alleen de rand slots" },
  { id: "fill", name: "Vullen", description: "Alle lege slots" },
  { id: "checkerboard", name: "Schaakbord", description: "Om-en-om patroon" },
];

export const BulkSlotEditor = ({ slots, onBulkUpdate, onClose }) => {
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [material, setMaterial] = useState("BLACK_STAINED_GLASS_PANE");
  const [displayName, setDisplayName] = useState(" ");
  const [pattern, setPattern] = useState(null);
  const [rowNum, setRowNum] = useState(0);
  const [colNum, setColNum] = useState(0);

  // Toggle slot selection
  const toggleSlot = (slotNum) => {
    setSelectedSlots(prev => 
      prev.includes(slotNum) 
        ? prev.filter(s => s !== slotNum)
        : [...prev, slotNum]
    );
  };

  // Select by pattern
  const selectPattern = (patternId) => {
    let newSelection = [];
    
    switch (patternId) {
      case "row":
        // Select entire row
        const rowStart = rowNum * 9;
        newSelection = Array.from({ length: 9 }, (_, i) => rowStart + i);
        break;
      case "column":
        // Select entire column
        newSelection = Array.from({ length: 6 }, (_, i) => colNum + (i * 9));
        break;
      case "border":
        // Select border slots (first row, last row, first col, last col)
        for (let i = 0; i < 54; i++) {
          const row = Math.floor(i / 9);
          const col = i % 9;
          if (row === 0 || row === 5 || col === 0 || col === 8) {
            newSelection.push(i);
          }
        }
        break;
      case "fill":
        // Select all slots that are AIR or empty
        for (let i = 0; i < 54; i++) {
          const existingSlot = slots.find(s => s.slot === i);
          if (!existingSlot || existingSlot.material === "AIR" || !existingSlot.material) {
            newSelection.push(i);
          }
        }
        break;
      case "checkerboard":
        // Checkerboard pattern
        for (let i = 0; i < 54; i++) {
          const row = Math.floor(i / 9);
          const col = i % 9;
          if ((row + col) % 2 === 0) {
            newSelection.push(i);
          }
        }
        break;
      default:
        break;
    }
    
    setSelectedSlots(newSelection);
    setPattern(patternId);
  };

  // Apply changes to selected slots
  const applyChanges = () => {
    if (selectedSlots.length === 0) {
      toast.error("Selecteer eerst slots");
      return;
    }

    const updates = selectedSlots.map(slotNum => ({
      slot: slotNum,
      material: material,
      display_name: displayName,
      lore: [],
      commands: [],
    }));

    onBulkUpdate(updates);
    toast.success(`${selectedSlots.length} slots bijgewerkt!`);
  };

  // Copy slot configuration
  const [copySource, setCopySource] = useState(null);

  const copyFromSlot = (slotNum) => {
    const sourceSlot = slots.find(s => s.slot === slotNum);
    if (sourceSlot) {
      setCopySource(sourceSlot);
      toast.success(`Slot ${slotNum} gekopieerd`);
    }
  };

  const pasteToSelected = () => {
    if (!copySource || selectedSlots.length === 0) {
      toast.error("Kopieer eerst een slot en selecteer doelen");
      return;
    }

    const updates = selectedSlots.map(slotNum => ({
      ...copySource,
      slot: slotNum,
    }));

    onBulkUpdate(updates);
    toast.success(`Geplakt naar ${selectedSlots.length} slots!`);
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedSlots([]);
    setPattern(null);
  };

  // Render mini inventory grid for selection
  const renderMiniGrid = () => {
    const gridSlots = [];
    for (let i = 0; i < 54; i++) {
      const isSelected = selectedSlots.includes(i);
      const existingSlot = slots.find(s => s.slot === i);
      const hasMaterial = existingSlot && existingSlot.material && existingSlot.material !== "AIR";
      
      gridSlots.push(
        <div
          key={i}
          className={`
            w-6 h-6 border cursor-pointer transition-all
            ${isSelected ? "bg-[#002FA7] border-[#002FA7]" : "bg-[#1A1A1A] border-[#2A2A2A]"}
            ${hasMaterial ? "opacity-100" : "opacity-50"}
            hover:border-[#00FF66]
          `}
          onClick={() => toggleSlot(i)}
          onContextMenu={(e) => {
            e.preventDefault();
            copyFromSlot(i);
          }}
          title={`Slot ${i}${existingSlot ? ` - ${existingSlot.material}` : ""}`}
        />
      );
    }
    return gridSlots;
  };

  return (
    <div className="mc-card" data-testid="bulk-slot-editor">
      <div className="mc-card-header flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Paintbrush size={16} className="text-[#FFCC00]" />
          <h3 className="font-['Chivo'] font-bold text-sm">Bulk Slot Editor</h3>
        </div>
        <span className="text-xs text-[#888888]">{selectedSlots.length} geselecteerd</span>
      </div>

      {/* Mini Grid for Selection */}
      <div className="mb-4">
        <Label className="form-label text-xs">Klik om te selecteren (Rechts-klik om te kopiëren)</Label>
        <div className="grid grid-cols-9 gap-0.5 p-2 bg-[#050505] border border-[#2A2A2A]">
          {renderMiniGrid()}
        </div>
      </div>

      {/* Pattern Selection */}
      <div className="mb-4">
        <Label className="form-label text-xs">Selectie Patronen</Label>
        <div className="grid grid-cols-3 gap-2">
          {PATTERNS.map(p => (
            <Button
              key={p.id}
              variant="outline"
              size="sm"
              className={`text-xs ${pattern === p.id ? "border-[#002FA7]" : ""}`}
              onClick={() => selectPattern(p.id)}
            >
              {p.name}
            </Button>
          ))}
        </div>
        
        {/* Row/Column selector */}
        {(pattern === "row" || pattern === "column") && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            {pattern === "row" && (
              <Select value={rowNum.toString()} onValueChange={(v) => { setRowNum(parseInt(v)); selectPattern("row"); }}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Rij" />
                </SelectTrigger>
                <SelectContent>
                  {[0,1,2,3,4,5].map(r => (
                    <SelectItem key={r} value={r.toString()}>Rij {r + 1}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {pattern === "column" && (
              <Select value={colNum.toString()} onValueChange={(v) => { setColNum(parseInt(v)); selectPattern("column"); }}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Kolom" />
                </SelectTrigger>
                <SelectContent>
                  {[0,1,2,3,4,5,6,7,8].map(c => (
                    <SelectItem key={c} value={c.toString()}>Kolom {c + 1}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}
      </div>

      {/* Material Selection */}
      <div className="mb-4">
        <Label className="form-label text-xs">Materiaal voor Selectie</Label>
        <Select value={material} onValueChange={setMaterial}>
          <SelectTrigger className="text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MATERIALS.map(m => (
              <SelectItem key={m} value={m}>{m.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Display Name */}
      <div className="mb-4">
        <Label className="form-label text-xs">Display Naam</Label>
        <Input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder=" "
          className="text-xs"
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button onClick={applyChanges} className="btn-primary w-full text-xs">
          <Paintbrush size={14} />
          <span className="ml-2">Toepassen op {selectedSlots.length} Slots</span>
        </Button>
        
        {copySource && (
          <Button onClick={pasteToSelected} variant="outline" className="w-full text-xs">
            <Copy size={14} />
            <span className="ml-2">Plak (van slot {copySource.slot})</span>
          </Button>
        )}
        
        <Button onClick={clearSelection} variant="outline" className="w-full text-xs">
          Selectie Wissen
        </Button>
        
        <Button onClick={onClose} variant="outline" className="w-full text-xs">
          Sluiten
        </Button>
      </div>

      {/* Tips */}
      <div className="mt-4 p-2 bg-[#0a0a0a] border border-[#2A2A2A]">
        <p className="text-[10px] text-[#888888]">
          <strong>Tips:</strong> Klik slots om te selecteren. Gebruik patronen voor snelle selectie. 
          Rechts-klik om een slot te kopiëren, dan selecteer doelen en klik "Plak".
        </p>
      </div>
    </div>
  );
};

export default BulkSlotEditor;

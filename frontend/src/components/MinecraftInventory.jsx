import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Material to color mapping
const materialColors = {
  "BLACK_STAINED_GLASS_PANE": "bg-[#1a1a1a]",
  "WHITE_STAINED_GLASS_PANE": "bg-[#f0f0f0]",
  "RED_STAINED_GLASS_PANE": "bg-[#b02e26]",
  "LIME_STAINED_GLASS_PANE": "bg-[#5e7c16]",
  "GREEN_STAINED_GLASS_PANE": "bg-[#5e7c16]",
  "ORANGE_STAINED_GLASS_PANE": "bg-[#f9801d]",
  "BLUE_STAINED_GLASS_PANE": "bg-[#3c44aa]",
  "LIGHT_GRAY_STAINED_GLASS_PANE": "bg-[#9d9d97]",
  "YELLOW_STAINED_GLASS_PANE": "bg-[#fed83d]",
  "PINK_STAINED_GLASS_PANE": "bg-[#f38baa]",
  "GRAY_STAINED_GLASS_PANE": "bg-[#474f52]",
};

// Material to icon mapping (using emojis as placeholders, can be replaced with actual textures)
const materialIcons = {
  "PLAYER_HEAD": "👤",
  "NETHERITE_SWORD": "⚔️",
  "COMPASS": "🧭",
  "SHIELD": "🛡️",
  "SPAWNER": "📦",
  "WILD_ARMOR_TRIM_SMITHING_TEMPLATE": "📜",
  "SKULL_BANNER_PATTERN": "🎭",
  "AMETHYST_CLUSTER": "💎",
  "CHEST": "📦",
  "SPIRE_ARMOR_TRIM_SMITHING_TEMPLATE": "💬",
  "BARRIER": "🚫",
  "GOLD_NUGGET": "🪙",
  "FILLED_MAP": "🗺️",
  "ENDER_CHEST": "🎁",
  "CHEST_MINECART": "🛒",
};

const getSlotStyle = (material) => {
  if (materialColors[material]) {
    return materialColors[material];
  }
  return "bg-[#121212]";
};

const getSlotIcon = (material) => {
  return materialIcons[material] || "";
};

const formatLore = (lore) => {
  if (!lore || lore.length === 0) return null;
  return lore.map((line, i) => (
    <div key={i} className="text-[#aaaaaa] text-xs">
      {line.replace(/&[0-9a-fklmnor]/g, "")}
    </div>
  ));
};

const formatDisplayName = (name) => {
  if (!name) return "";
  return name.replace(/&[0-9a-fklmnor]/g, "");
};

export const MinecraftInventory = ({ 
  slots = [], 
  onSlotClick, 
  selectedSlot,
  title = "Inventory Preview",
  showSlotNumbers = false 
}) => {
  const [hoveredSlot, setHoveredSlot] = useState(null);

  // Create 54 slots (6 rows x 9 columns)
  const renderSlots = () => {
    const slotElements = [];
    
    for (let i = 0; i < 54; i++) {
      const slotData = slots.find(s => s.slot === i);
      const material = slotData?.material || "";
      const isSelected = selectedSlot === i;
      const isHovered = hoveredSlot === i;
      
      const slotContent = (
        <div
          key={i}
          className={`
            mc-slot 
            ${getSlotStyle(material)} 
            ${isSelected ? "selected ring-1 ring-[#002FA7]" : ""}
            ${!material.includes("GLASS_PANE") && material ? "cursor-pointer" : ""}
          `}
          onClick={() => onSlotClick?.(i, slotData)}
          onMouseEnter={() => setHoveredSlot(i)}
          onMouseLeave={() => setHoveredSlot(null)}
          data-testid={`inventory-slot-${i}`}
        >
          {showSlotNumbers && (
            <span className="absolute top-0 left-1 text-[8px] text-[#555]">{i}</span>
          )}
          {getSlotIcon(material) && (
            <span className="text-lg">{getSlotIcon(material)}</span>
          )}
        </div>
      );

      if (slotData && slotData.display_name && !slotData.material?.includes("GLASS_PANE")) {
        slotElements.push(
          <TooltipProvider key={i}>
            <Tooltip>
              <TooltipTrigger asChild>
                {slotContent}
              </TooltipTrigger>
              <TooltipContent 
                side="right" 
                className="bg-[#1a0a2e] border-2 border-[#5b2da8] p-3 max-w-[300px]"
              >
                <div className="text-[#ffff55] font-bold mb-1">
                  {formatDisplayName(slotData.display_name)}
                </div>
                {formatLore(slotData.lore)}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      } else {
        slotElements.push(slotContent);
      }
    }
    
    return slotElements;
  };

  return (
    <div className="mc-card" data-testid="minecraft-inventory">
      <div className="mc-card-header flex justify-between items-center">
        <h3 className="font-['Chivo'] font-bold text-sm uppercase tracking-wider">
          {title}
        </h3>
        <span className="text-xs text-[#888888]">54 slots (6x9)</span>
      </div>
      <div className="mc-inventory">
        {renderSlots()}
      </div>
    </div>
  );
};

export default MinecraftInventory;

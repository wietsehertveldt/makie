import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Dashboard from "@/pages/Dashboard";
import ProfileMenu from "@/pages/ProfileMenu";
import CompetitionsPage from "@/pages/CompetitionsPage";
import SeasonPassPage from "@/pages/SeasonPassPage";
import QuestsPage from "@/pages/QuestsPage";
import LootPage from "@/pages/LootPage";
import PlayersPage from "@/pages/PlayersPage";
import KingdomsPage from "@/pages/KingdomsPage";
import YamlExportPage from "@/pages/YamlExportPage";
import HandleidingPage from "@/pages/HandleidingPage";
import TemplatesPage from "@/pages/TemplatesPage";

function App() {
  return (
    <div className="App min-h-screen bg-[#050505]">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile-menu" element={<ProfileMenu />} />
          <Route path="/competitions" element={<CompetitionsPage />} />
          <Route path="/season-pass" element={<SeasonPassPage />} />
          <Route path="/quests" element={<QuestsPage />} />
          <Route path="/loot" element={<LootPage />} />
          <Route path="/players" element={<PlayersPage />} />
          <Route path="/kingdoms" element={<KingdomsPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/yaml-export" element={<YamlExportPage />} />
          <Route path="/handleiding" element={<HandleidingPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" />
    </div>
  );
}

export default App;

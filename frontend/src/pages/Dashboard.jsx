import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { 
  Trophy, 
  Users, 
  Crown, 
  Sparkles, 
  ScrollText,
  ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="mc-card" data-testid={`stat-${title.toLowerCase().replace(/\s/g, "-")}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-[#888888] uppercase tracking-wider mb-1">{title}</p>
        <p className="text-3xl font-bold font-['Chivo']" style={{ color }}>
          {value}
        </p>
      </div>
      <div 
        className="p-3 border border-[#2A2A2A]"
        style={{ color }}
      >
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const QuickAction = ({ title, description, path, icon: Icon }) => (
  <Link 
    to={path}
    className="mc-card hover:border-[#002FA7] transition-colors group"
    data-testid={`quick-action-${path.replace("/", "")}`}
  >
    <div className="flex items-center gap-4">
      <div className="p-3 bg-[#050505] border border-[#2A2A2A]">
        <Icon size={20} className="text-[#888888] group-hover:text-[#FFFFFF]" />
      </div>
      <div className="flex-1">
        <h4 className="font-['Chivo'] font-bold text-sm">{title}</h4>
        <p className="text-xs text-[#888888] mt-1">{description}</p>
      </div>
      <ArrowRight size={16} className="text-[#888888] group-hover:text-[#002FA7]" />
    </div>
  </Link>
);

export const Dashboard = () => {
  const [stats, setStats] = useState({
    players: 0,
    kingdoms: 0,
    competitions: 0,
    quests: 0,
    activeSeason: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [players, kingdoms, competitions, quests, season] = await Promise.all([
          axios.get(`${API}/players`),
          axios.get(`${API}/kingdoms`),
          axios.get(`${API}/competitions`),
          axios.get(`${API}/quests`),
          axios.get(`${API}/seasons/active`).catch(() => ({ data: null })),
        ]);

        setStats({
          players: players.data.length,
          kingdoms: kingdoms.data.length,
          competitions: competitions.data.filter(c => c.active).length,
          quests: quests.data.length,
          activeSeason: season.data,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#050505]">
      <Sidebar />
      <main className="main-content" data-testid="dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-black font-['Chivo'] tracking-tighter">
            Dashboard
          </h1>
          <p className="text-[#888888] mt-2">
            Minecraft Menu Configurator & DeluxeMenus YAML Generator
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard 
            title="Spelers" 
            value={loading ? "..." : stats.players} 
            icon={Users}
            color="#00FF66"
          />
          <StatCard 
            title="Kingdoms" 
            value={loading ? "..." : stats.kingdoms} 
            icon={Crown}
            color="#FFCC00"
          />
          <StatCard 
            title="Actieve Competities" 
            value={loading ? "..." : stats.competitions} 
            icon={Trophy}
            color="#FF3333"
          />
          <StatCard 
            title="World Quests" 
            value={loading ? "..." : stats.quests} 
            icon={ScrollText}
            color="#002FA7"
          />
        </div>

        {/* Active Season Banner */}
        {stats.activeSeason && (
          <div className="mc-card mb-8 border-l-4 border-l-[#00FF66]" data-testid="active-season-banner">
            <div className="flex items-center gap-4">
              <Sparkles className="text-[#FFCC00]" size={32} />
              <div>
                <h3 className="font-['Chivo'] font-bold text-lg">
                  Season Actief: {stats.activeSeason.name}
                </h3>
                <p className="text-[#888888] text-sm">
                  {stats.activeSeason.xp_boost_active && (
                    <span className="text-[#00FF66] mr-2">2x XP BOOST ACTIEF!</span>
                  )}
                  Loopt tot {new Date(stats.activeSeason.end_date).toLocaleDateString("nl-NL")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-bold font-['Chivo'] mb-4">Snelle Acties</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <QuickAction
              title="Profiel Menu Configureren"
              description="Bewerk het /profile menu layout en items"
              path="/profile-menu"
              icon={Users}
            />
            <QuickAction
              title="Competitie Starten"
              description="Start een nieuwe PVP of Grinding competitie"
              path="/competitions"
              icon={Trophy}
            />
            <QuickAction
              title="Season Pass Beheren"
              description="Configureer levels, rewards en XP boosters"
              path="/season-pass"
              icon={Sparkles}
            />
            <QuickAction
              title="YAML Exporteren"
              description="Download alle menu configs voor DeluxeMenus"
              path="/yaml-export"
              icon={ScrollText}
            />
          </div>
        </div>

        {/* Info Panel */}
        <div className="mc-card">
          <h2 className="font-['Chivo'] font-bold mb-4">Integratie Info</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-[#888888] uppercase text-xs tracking-wider mb-1">Kingdoms Plugin</p>
              <p className="text-[#00FF66]">KingdomsX</p>
            </div>
            <div>
              <p className="text-[#888888] uppercase text-xs tracking-wider mb-1">Permissions Plugin</p>
              <p className="text-[#00FF66]">LuckPerms</p>
            </div>
            <div>
              <p className="text-[#888888] uppercase text-xs tracking-wider mb-1">Menu Plugin</p>
              <p className="text-[#00FF66]">DeluxeMenus</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

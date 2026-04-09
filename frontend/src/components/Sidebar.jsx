import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  User, 
  Trophy, 
  Sparkles, 
  ScrollText, 
  Package, 
  Users, 
  Crown,
  FileCode,
  BookOpen,
  Layout
} from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/profile-menu", label: "Profiel Menu", icon: User },
  { path: "/competitions", label: "Competities", icon: Trophy },
  { path: "/season-pass", label: "Season Pass", icon: Sparkles },
  { path: "/quests", label: "World Quests", icon: ScrollText },
  { path: "/loot", label: "Loot", icon: Package },
  { path: "/players", label: "Spelers", icon: Users },
  { path: "/kingdoms", label: "Kingdoms", icon: Crown },
  { path: "/templates", label: "Templates", icon: Layout },
  { path: "/yaml-export", label: "YAML Export", icon: FileCode },
  { path: "/handleiding", label: "Handleiding", icon: BookOpen },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="sidebar" data-testid="sidebar">
      <div className="p-4 border-b border-[#2A2A2A]">
        <h1 className="font-bold text-lg tracking-tight font-['Chivo']">
          MC Menu Config
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          DeluxeMenus Generator
        </p>
      </div>
      
      <nav className="py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link ${isActive ? "active" : ""}`}
              data-testid={`nav-${item.path.replace("/", "") || "dashboard"}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#2A2A2A]">
        <div className="text-xs text-[#888888]">
          <p>KingdomsX + LuckPerms</p>
          <p className="text-[#00FF66] mt-1">Integratie Actief</p>
        </div>
        <p className="text-[10px] text-[#555555] mt-2">made by explorertje</p>
      </div>
    </aside>
  );
};

export default Sidebar;

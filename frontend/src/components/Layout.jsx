import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Struktur persis SHAKA OS.html
  // .wrap -> display: flex; height: 100vh; position: relative
  // .sb -> flex-shrink: 0; width: 198px
  // .main -> flex: 1; display: flex; flex-direction: column
  // .topbar -> flex-shrink: 0
  // .cnt -> flex: 1; overflow-y: auto
  return (
    <div className="wrap">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <div className="cnt">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

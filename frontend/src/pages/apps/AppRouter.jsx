import { useParams, Navigate } from "react-router-dom";
import { getApp } from "../../config/apps";
import MeetMind from "./MeetMind";

// Memilih komponen app berdasarkan slug. App "live"punya komponen sendiri;
const LIVE = {
  meetmind: MeetMind,
};

export default function AppRouter() {
  const { slug } = useParams();
  const app = getApp(slug);
  if (app && app.status === "live"&& LIVE[slug]) {
    const Comp = LIVE[slug];
    return <Comp />;
  }
  // Redirect ke meetmind jika router tidak valid
  return <Navigate to="/apps/meetmind" replace />;
}
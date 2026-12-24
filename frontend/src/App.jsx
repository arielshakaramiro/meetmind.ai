import GlyphBackground from "./components/glyph/GlyphBackground";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import Admin from "./pages/Admin";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Login from "./pages/Login";
import MeetMind from "./pages/MeetMind";

export default function App() {
  return (
    <AuthProvider>
      <GlyphBackground />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login key="login" mode="login" />} />
          <Route path="/register" element={<Login key="register" mode="register" />} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/meetmind" element={<MeetMind />} />
            <Route path="/history" element={<History />} />
            <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

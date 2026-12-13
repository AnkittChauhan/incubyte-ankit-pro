import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DotGridBackground } from "./components/DotGridBackground";
import { Navbar } from "./components/Navbar";
import { AdminRoute, ProtectedRoute } from "./components/RouteGuards";
import { AuthProvider } from "./context/AuthContext";
import { AdminEventsPage } from "./pages/AdminEventsPage";
import { EventsDashboardPage } from "./pages/EventsDashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { MyBookingsPage } from "./pages/MyBookingsPage";
import { RegisterPage } from "./pages/RegisterPage";

export function AppRoutes() {
  return (
    <div className="relative min-h-screen text-black">
      <DotGridBackground />
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<EventsDashboardPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminEventsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

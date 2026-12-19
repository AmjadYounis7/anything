import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Spinner, ToastProvider } from "@/components/ui";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { Dashboard } from "@/pages/Dashboard";
import { Explore } from "@/pages/Explore";
import { Landing } from "@/pages/Landing";
import { Login } from "@/pages/Login";
import { NotFound } from "@/pages/NotFound";
import { Profile } from "@/pages/Profile";
import { Register } from "@/pages/Register";

const RoomPage = lazy(() =>
  import("@/pages/RoomPage").then((module) => ({ default: module.RoomPage })),
);

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/explore"
            element={
              <RequireAuth>
                <Explore />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route
            path="/rooms/:roomId"
            element={
              <RequireAuth>
                <Suspense fallback={<Spinner />}>
                  <RoomPage />
                </Suspense>
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

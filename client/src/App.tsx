import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { RequireAuth } from "@/lib/auth";
import { ToastProvider } from "@/components/ui";
import { Landing } from "@/pages/Landing";
import { Login, Register } from "@/pages/Auth";
import { Dashboard } from "@/pages/Dashboard";
import { PublicRooms } from "@/pages/PublicRooms";
import { CreateRoom } from "@/pages/RoomForm";
import { RoomSettings } from "@/pages/RoomSettings";
import { InviteByCode, InviteByLink } from "@/pages/Invitation";
import { Profile } from "@/pages/Profile";
import { NotFound } from "@/pages/NotFound";
import { Spinner } from "@/components/ui";

// The editor (CodeMirror) is the heaviest part of the app, so it loads only when a room opens.
const RoomWorkspace = lazy(() =>
  import("@/pages/RoomWorkspace").then((m) => ({ default: m.RoomWorkspace })),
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
            path="/rooms"
            element={
              <RequireAuth>
                <PublicRooms />
              </RequireAuth>
            }
          />
          <Route
            path="/rooms/new"
            element={
              <RequireAuth>
                <CreateRoom />
              </RequireAuth>
            }
          />
          <Route
            path="/rooms/:roomId"
            element={
              <RequireAuth>
                <Suspense fallback={<Spinner />}>
                  <RoomWorkspace />
                </Suspense>
              </RequireAuth>
            }
          />
          <Route
            path="/rooms/:roomId/settings"
            element={
              <RequireAuth>
                <RoomSettings />
              </RequireAuth>
            }
          />
          {/* The two ways in from an invitation email: the link, or the code typed by hand. */}
          <Route
            path="/invite/:token"
            element={
              <RequireAuth>
                <InviteByLink />
              </RequireAuth>
            }
          />
          <Route
            path="/join"
            element={
              <RequireAuth>
                <InviteByCode />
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

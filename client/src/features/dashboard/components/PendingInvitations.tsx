import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button, RoleBadge, useToast } from "@/components/ui";
import { roomsApi } from "@/features/room/rooms.api";
import type { Invitation } from "@/features/room/rooms.types";

// Invitations sent to your email. Hidden when there are none.
export function PendingInvitations() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [busyToken, setBusyToken] = useState("");
  const navigate = useNavigate();
  const showToast = useToast();

  useEffect(() => {
    roomsApi
      .myInvitations()
      .then((data) => setInvitations(data.invitations))
      .catch(() => setInvitations([]));
  }, []);

  async function answer(invitation: Invitation, accept: boolean) {
    setBusyToken(invitation.token);
    try {
      if (accept) {
        await roomsApi.acceptInvitation(invitation.token);
        navigate(`/rooms/${invitation.roomId}`);
        return;
      }
      await roomsApi.declineInvitation(invitation.token);
      setInvitations((all) => all.filter((i) => i.token !== invitation.token));
      showToast("Invitation declined.");
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setBusyToken("");
    }
  }

  if (invitations.length === 0) return null;

  return (
    <section aria-labelledby="invites-h" className="mb-12 flex flex-col gap-4">
      <h2
        id="invites-h"
        className="font-display text-3xl font-semibold tracking-[-0.025em]"
      >
        Invitations for you
      </h2>
      <ul className="flex flex-col gap-3">
        {invitations.map((invitation) => (
          <li
            key={invitation.token}
            className="border-line bg-surface rounded-panel flex flex-wrap items-center gap-3 border p-4"
          >
            <p className="min-w-0 flex-1">
              <span className="font-semibold">{invitation.invitedBy}</span>{" "}
              invited you to{" "}
              <span className="font-semibold">{invitation.roomName}</span>
            </p>
            <RoleBadge role={invitation.role} />
            <Button
              size="sm"
              loading={busyToken === invitation.token}
              onClick={() => answer(invitation, true)}
            >
              Accept
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busyToken === invitation.token}
              onClick={() => answer(invitation, false)}
            >
              Decline
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

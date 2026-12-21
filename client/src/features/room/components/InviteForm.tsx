import { useState, type FormEvent } from "react";
import { Button, SelectControl, useToast } from "@/components/ui";
import { FormError } from "@/features/auth/components/FormError";
import { INVITE_ROLE_OPTIONS } from "../rooms.config";
import { roomsApi } from "../rooms.api";
import { RoomRole } from "../rooms.types";

const INPUT =
  "rounded-control border-line-strong bg-canvas focus:border-primary h-10 border px-3 focus:outline-none";

// Owner only. Sends an email; the person accepts from their dashboard.
export function InviteForm({ roomId }: { roomId: number }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(RoomRole.Editor);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const showToast = useToast();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return setError("Enter a valid email address.");
    }

    setIsSending(true);
    setError("");
    try {
      const { message } = await roomsApi.invite(roomId, email.trim(), role);
      showToast(message);
      setEmail("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <p className="font-semibold">Invite by email</p>
      <input
        type="email"
        value={email}
        aria-label="Email to invite"
        placeholder="teammate@example.com"
        onChange={(event) => setEmail(event.target.value)}
        className={INPUT}
      />
      <div className="flex gap-2">
        <SelectControl
          value={role}
          options={INVITE_ROLE_OPTIONS}
          aria-label="Role for the invited person"
          onChange={(value) => {
            if (value === RoomRole.Editor || value === RoomRole.Guest) {
              setRole(value);
            }
          }}
          className="h-10 flex-1"
        />
        <Button type="submit" size="sm" loading={isSending}>
          Send invite
        </Button>
      </div>
      <FormError message={error} />
    </form>
  );
}

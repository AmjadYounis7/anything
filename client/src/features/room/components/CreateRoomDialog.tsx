import { useNavigate } from "react-router";
import { Dialog, useToast } from "@/components/ui";
import { roomsApi } from "../rooms.api";
import type { RoomFormValues } from "../rooms.types";
import { RoomForm } from "./RoomForm";

export function CreateRoomDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const showToast = useToast();

  async function createRoom(values: RoomFormValues) {
    const { room } = await roomsApi.create(values);
    showToast("Room created.");
    navigate(`/rooms/${room.id}`);
  }

  return (
    <Dialog
      title="Create a room"
      description="You'll be the owner. Invite your teammates after."
      onClose={onClose}
    >
      <RoomForm
        submitLabel="Create room"
        onSubmit={createRoom}
        onCancel={onClose}
      />
    </Dialog>
  );
}

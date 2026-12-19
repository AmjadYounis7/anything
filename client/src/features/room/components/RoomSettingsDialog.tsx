import { useState } from "react";
import { useNavigate } from "react-router";
import { Button, Dialog, useToast } from "@/components/ui";
import { roomsApi } from "../rooms.api";
import type { Room, RoomFormValues } from "../rooms.types";
import { RoomForm } from "./RoomForm";

type RoomSettingsDialogProps = {
  room: Room;
  onSaved: () => void;
  onClose: () => void;
};

// Owner only: edit the room, or delete it after a second click.
export function RoomSettingsDialog({
  room,
  onSaved,
  onClose,
}: RoomSettingsDialogProps) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function save(values: RoomFormValues) {
    await roomsApi.update(room.id, values);
    showToast("Room saved.");
    onSaved();
    onClose();
  }

  async function deleteRoom() {
    setIsDeleting(true);
    try {
      await roomsApi.remove(room.id);
      showToast("Room deleted.");
      navigate("/dashboard");
    } catch (err) {
      showToast((err as Error).message, "error");
      setIsDeleting(false);
    }
  }

  return (
    <Dialog title="Room settings" onClose={onClose}>
      <RoomForm
        initial={{
          name: room.name,
          description: room.description ?? "",
          mainLanguage: room.mainLanguage,
          visibility: room.visibility,
        }}
        submitLabel="Save changes"
        onSubmit={save}
        onCancel={onClose}
      />

      <div className="border-line mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
        <p className="text-muted text-sm">
          {confirmDelete
            ? "This deletes the code, chat and comments for everyone."
            : "Delete this room for everyone."}
        </p>
        <Button
          variant={confirmDelete ? "danger" : "outline"}
          loading={isDeleting}
          onClick={() =>
            confirmDelete ? deleteRoom() : setConfirmDelete(true)
          }
        >
          {confirmDelete ? "Yes, delete room" : "Delete room"}
        </Button>
      </div>
    </Dialog>
  );
}


import { useState, type FormEvent } from "react";
import { Button, FieldShell } from "@/components/ui";
import { controlClass } from "@/components/ui/FieldShell";
import { roomsApi, type CreateRoomInput } from "../rooms.api";
import { useRoomsStore } from "../rooms.store";
import { useToast } from "@/components/ui";

type CreateRoomDialogProps = {
  onClose: () => void;
};

export function CreateRoomDialog({ onClose }: CreateRoomDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [mainLanguage, setMainLanguage] = useState("javascript");
  const [visibility, setVisibility] = useState<"public" | "private">("private");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRooms = useRoomsStore((state) => state.loadRooms);
  const showToast = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Room name is required.");
      return;
    }

    const input: CreateRoomInput = {
      name: name.trim(),
      description: description.trim(),
      mainLanguage,
      visibility,
    };

    setIsLoading(true);
    setError(null);

    try {
      await roomsApi.create(input);
      await loadRooms();

      showToast("Room created successfully.", "ok");
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create room.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-room-title"
        className="bg-surface border-line w-full max-w-lg rounded-2xl border p-6 shadow-xl"
      >
        <div className="mb-6">
          <h2
            id="create-room-title"
            className="font-display text-2xl font-semibold"
          >
            Create a room
          </h2>
          <p className="text-muted mt-1 text-sm">
            Set up a new space to collaborate on code.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldShell label="Room name">
            {({ id, invalid }) => (
              <input
                id={id}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Web Development Project"
                maxLength={100}
                required
                className={controlClass(invalid, "h-11")}
              />
            )}
          </FieldShell>

          <FieldShell label="Description" optional>
            {({ id, invalid }) => (
              <textarea
                id={id}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is this room about?"
                maxLength={1000}
                rows={3}
                className={controlClass(invalid, "py-3")}
              />
            )}
          </FieldShell>

          <FieldShell label="Programming language">
            {({ id, invalid }) => (
              <select
                id={id}
                value={mainLanguage}
                onChange={(event) => setMainLanguage(event.target.value)}
                className={controlClass(invalid, "h-11")}
              >
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            )}
          </FieldShell>

          <FieldShell label="Room visibility">
            {({ id, invalid }) => (
              <select
                id={id}
                value={visibility}
                onChange={(event) =>
                  setVisibility(event.target.value as "public" | "private")
                }
                className={controlClass(invalid, "h-11")}
              >
                <option value="private">Private</option>
                <option value="public">Public</option>
              </select>
            )}
          </FieldShell>

          {error && (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>

            <Button type="submit" loading={isLoading}>
              Create room
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

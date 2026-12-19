import { useState, type FormEvent } from "react";
import { Button, FieldShell, SelectField, TextField } from "@/components/ui";
import { controlClass } from "@/components/ui/FieldShell";
import { FormError } from "@/features/auth/components/FormError";
import { LANGUAGE_OPTIONS, VISIBILITY_OPTIONS } from "../rooms.config";
import { RoomVisibility, type RoomFormValues } from "../rooms.types";

export const EMPTY_ROOM: RoomFormValues = {
  name: "",
  description: "",
  mainLanguage: "javascript",
  visibility: RoomVisibility.Private,
};

type RoomFormProps = {
  initial?: RoomFormValues;
  submitLabel: string;
  onSubmit: (values: RoomFormValues) => Promise<void>;
  onCancel: () => void;
};

// Shared by "Create room" and "Room settings".
export function RoomForm({
  initial = EMPTY_ROOM,
  submitLabel,
  onSubmit,
  onCancel,
}: RoomFormProps) {
  const [values, setValues] = useState(initial);
  const [nameError, setNameError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const set = (field: keyof RoomFormValues) => (value: string) =>
    setValues({ ...values, [field]: value });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const name = values.name.trim();
    setNameError(
      name.length < 3 ? "Room name needs at least 3 characters." : "",
    );
    if (name.length < 3) return;

    setIsSaving(true);
    setServerError("");
    try {
      await onSubmit({
        ...values,
        name,
        description: values.description.trim(),
      });
    } catch (err) {
      setServerError((err as Error).message);
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        label="Room name"
        value={values.name}
        maxLength={100}
        error={nameError}
        placeholder="e.g. Sorting practice"
        onChange={(event) => set("name")(event.target.value)}
      />
      <FieldShell label="Description" optional>
        {({ id }) => (
          <textarea
            id={id}
            rows={3}
            maxLength={1000}
            value={values.description}
            placeholder="What is this room about?"
            onChange={(event) => set("description")(event.target.value)}
            className={controlClass(false, "py-3")}
          />
        )}
      </FieldShell>
      <SelectField
        label="Language"
        options={LANGUAGE_OPTIONS}
        value={values.mainLanguage}
        onChange={(event) => set("mainLanguage")(event.target.value)}
      />
      <SelectField
        label="Who can join"
        options={VISIBILITY_OPTIONS}
        value={values.visibility}
        onChange={(event) => set("visibility")(event.target.value)}
      />
      <FormError message={serverError} />
      <div className="mt-2 flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSaving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

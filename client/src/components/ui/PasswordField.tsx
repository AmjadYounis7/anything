import { useState } from "react";
import { TextField, type TextFieldProps } from "./TextField";

export function PasswordField(
  props: Omit<TextFieldProps, "type" | "trailing">,
) {
  const [shown, setShown] = useState(false);

  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-pressed={shown}
          aria-label="Show password"
          className="bg-secondary text-ink min-h-10 min-w-16 rounded-lg px-3 text-sm font-semibold"
        >
          {shown ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

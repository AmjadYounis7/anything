import { useState } from "react";
import { Button, TextField } from "@/components/ui";
import { authApi } from "../auth.api";
import { forgotPasswordSchema } from "../auth.schemas";
import { useAuthForm } from "../useAuthForm";
import { FormError } from "./FormError";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState("");

  const { field, handleSubmit, isSubmitting, serverError } = useAuthForm(
    forgotPasswordSchema,
    { email: "" },
    async ({ email }) => {
      await authApi.forgotPassword(email);
      setSentTo(email);
    },
  );

  if (sentTo) {
    return (
      <p role="status" className="text-ink-2 max-w-[34em] text-lg">
        If <strong className="text-ink">{sentTo}</strong> has an account, a
        reset link is on its way. It works for 1 hour. Check your spam folder if
        you don’t see it.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-[480px] flex-col gap-5"
    >
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        {...field("email")}
      />
      <FormError message={serverError} />
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Sending the link" : "Email me a reset link"}
      </Button>
    </form>
  );
}

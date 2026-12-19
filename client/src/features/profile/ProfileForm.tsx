import { Button, PasswordField, TextField, useToast } from "@/components/ui";
import { authApi } from "@/features/auth/auth.api";
import { profileSchema } from "@/features/auth/auth.schemas";
import { useAuthStore } from "@/features/auth/auth.store";
import { FormError } from "@/features/auth/components/FormError";
import { useAuthForm } from "@/features/auth/useAuthForm";
import { useCurrentUser } from "@/features/auth/useCurrentUser";

// `onSaved` lets the page reset the form so the password boxes are empty again.
export function ProfileForm({ onSaved }: { onSaved: () => void }) {
  const user = useCurrentUser();
  const setUser = useAuthStore((state) => state.setUser);
  const showToast = useToast();

  const { field, handleSubmit, isSubmitting, serverError } = useAuthForm(
    profileSchema,
    {
      username: user.username,
      email: user.email,
      currentPassword: "",
      newPassword: "",
    },
    async (data) => {
      const result = await authApi.updateProfile(data);
      setUser(result.user);
      showToast("Profile saved.");
      onSaved();
    },
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-[480px] flex-col gap-5"
    >
      <TextField
        label="Username"
        autoComplete="username"
        {...field("username")}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        {...field("email")}
      />
      <PasswordField
        label="New password"
        optional
        autoComplete="new-password"
        hint="Leave empty to keep your password."
        {...field("newPassword")}
      />
      <PasswordField
        label="Current password"
        autoComplete="current-password"
        hint="Needed to save any change."
        {...field("currentPassword")}
      />
      <FormError message={serverError} />
      <Button type="submit" size="lg" loading={isSubmitting}>
        Save profile
      </Button>
    </form>
  );
}

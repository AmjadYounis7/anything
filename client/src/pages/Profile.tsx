import { useState } from "react";
import { useTitle } from "@/lib/useTitle";
import { AppPage } from "@/components/layout/AppPage";
import { ProfileForm } from "@/features/profile/ProfileForm";

export function Profile() {
  useTitle("Your profile");
  const [formKey, setFormKey] = useState(0);

  return (
    <AppPage>
      <div className="mb-10 flex flex-col gap-3">
        <h1 className="ink-fade font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">
          Your profile
        </h1>
        <p className="text-ink-2 max-w-[60ch] text-lg">
          Your username is shown next to your cursor, messages and comments.
        </p>
      </div>
      <ProfileForm key={formKey} onSaved={() => setFormKey((key) => key + 1)} />
    </AppPage>
  );
}

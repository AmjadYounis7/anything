import type { ReactNode } from "react";
import { cn } from "@/components/ui";
import { SECTION_TITLE } from "../landing.config";

type SectionIntroProps = {
  id: string;
  title: string;
  titleWidth: string;
  textWidth?: string;
  children: ReactNode;
};

export function SectionIntro({
  id,
  title,
  titleWidth,
  textWidth = "max-w-[34em]",
  children,
}: SectionIntroProps) {
  return (
    <div className="mb-14 grid gap-6 lg:grid-cols-2 lg:items-end">
      <h2 id={id} className={cn(SECTION_TITLE, "reveal ink-fade", titleWidth)}>
        {title}
      </h2>
      <p className={cn("text-ink-2 text-lg lg:justify-self-end", textWidth)}>
        {children}
      </p>
    </div>
  );
}

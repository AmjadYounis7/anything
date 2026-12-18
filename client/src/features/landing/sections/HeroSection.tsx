import { useRef } from "react";
import { LinkButton, cn } from "@/components/ui";
import { CONTAINER } from "../landing.config";
import { Headline } from "../components/Headline";
import { HeroPointers } from "../components/HeroPointers";
import { YouPointer } from "../components/YouPointer";
import { RoomPreview } from "../components/room-preview/RoomPreview";
import { useStartLink } from "./useStartLink";

export function HeroSection() {
  const hero = useRef<HTMLElement>(null);
  const start = useStartLink();

  return (
    <section
      ref={hero}
      aria-label="Introduction"
      className="relative -mt-16 pt-16"
    >
      <YouPointer area={hero} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] bg-[radial-gradient(ellipse_60%_45%_at_50%_0%,rgba(40,129,159,.32),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(#1a2e35_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_15%,#000,transparent)] [background-size:28px_28px]"
      />
      <div className={cn(CONTAINER, "relative pt-20 text-center sm:pt-32")}>
        <HeroPointers />
        <Headline />
        <p className="text-ink-2 mx-auto mt-10 max-w-[36em] text-lg leading-8 sm:text-[20px]">
          One place for a small team to write, discuss and improve code: live
          editing, comments on exact lines and a room chat, with a clear role
          for everyone in the room.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <LinkButton to={start.to} size="lg" className="rounded-full px-8">
            {start.label}
          </LinkButton>
          {!start.isLoggedIn && (
            <LinkButton
              to="/login"
              size="lg"
              variant="outline"
              className="rounded-full px-8"
            >
              Log in
            </LinkButton>
          )}
        </div>
      </div>
      <div className={cn(CONTAINER, "relative mt-20 text-left sm:mt-28")}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[10%] -bottom-10 h-40 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(40,129,159,.35),transparent_70%)] blur-2xl"
        />
        <RoomPreview />
      </div>
    </section>
  );
}

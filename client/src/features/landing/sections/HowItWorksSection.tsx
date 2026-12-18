import { cn } from "@/components/ui";
import { CONTAINER, SECTION_TITLE, SETUP_STEPS } from "../landing.config";
import { LoopRing } from "../components/LoopRing";

const STEP_BADGE =
  "absolute top-0 -left-14 grid size-10 place-items-center rounded-full font-display text-lg font-bold";

export function HowItWorksSection() {
  return (
    <section
      id="how"
      aria-labelledby="how-h"
      className={cn(CONTAINER, "mt-36 scroll-mt-28 sm:mt-52")}
    >
      <h2
        id="how-h"
        className={cn(SECTION_TITLE, "reveal ink-fade mb-14 max-w-[11em]")}
      >
        Set up once, then edit and comment on repeat
      </h2>
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <ol className="relative flex flex-col gap-10 pl-14">
          <span
            aria-hidden="true"
            className="from-line-strong via-line-strong to-spark absolute top-3 bottom-3 left-[19px] w-px bg-gradient-to-b"
          />
          {SETUP_STEPS.map((step, i) => (
            <li
              key={step.title}
              className="reveal relative flex flex-col gap-2"
            >
              <span
                aria-hidden="true"
                className={cn(STEP_BADGE, "edge [--edge-fill:#0a1518]")}
              >
                {i + 1}
              </span>
              <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em]">
                {step.title}
              </h3>
              <p className="text-ink-2 max-w-[36ch]">{step.text}</p>
            </li>
          ))}
          <li className="reveal text-ink-2 relative flex flex-col gap-2">
            <span
              aria-hidden="true"
              className={cn(STEP_BADGE, "bg-spark text-canvas")}
            >
              ∞
            </span>
            <span className="pt-2">
              Then the team stays in the loop on the right. Guests join by
              invitation too: they watch and read, but don’t edit.
            </span>
          </li>
        </ol>
        <LoopRing />
      </div>
    </section>
  );
}

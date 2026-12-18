import { cn } from "@/components/ui";
import { CONTAINER, SECTION_TITLE } from "../landing.config";
import { FeatureGrid } from "../components/features/FeatureGrid";
import { RoleCards } from "../components/RoleCards";
import { RoleCompare } from "../components/roles/RoleCompare";
import { ThreeIntoOne } from "../components/ThreeIntoOne";
import { Playground } from "../playground/Playground";
import { SectionIntro } from "./SectionIntro";

const SECTION = cn(CONTAINER, "mt-36 scroll-mt-28 sm:mt-52");

export function ProblemSection() {
  return (
    <section aria-labelledby="problem-h" className={SECTION}>
      <SectionIntro
        id="problem-h"
        title="Three tools for one conversation about code"
        titleWidth="max-w-[10em]"
      >
        Changes get lost, feedback is scattered, and nobody can tell who changed
        what. A full Git workflow is too heavy for quick collaboration, learning
        or an interview.
      </SectionIntro>
      <ThreeIntoOne />
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="features-h" className={SECTION}>
      <h2
        id="features-h"
        className={cn(SECTION_TITLE, "reveal ink-fade mb-14 max-w-[11em]")}
      >
        Everything happens in the room
      </h2>
      <FeatureGrid />
    </section>
  );
}

export function RolesSection() {
  return (
    <section id="roles" aria-labelledby="roles-h" className={SECTION}>
      <SectionIntro
        id="roles-h"
        title="Everyone knows what they can do"
        titleWidth="max-w-[9em]"
        textWidth="max-w-[32em]"
      >
        The person who creates a room is its Owner. Everyone they invite is an
        Editor or a Guest, and the same person can be an Owner in one room and a
        Guest in another. Drag to compare what each one sees.
      </SectionIntro>
      <div className="flex flex-col gap-6">
        <RoleCompare />
        <RoleCards />
      </div>
    </section>
  );
}

export function TrySection() {
  return (
    <section id="try" aria-labelledby="try-h" className={SECTION}>
      <SectionIntro
        id="try-h"
        title="Line 7 is yours"
        titleWidth="max-w-[9em]"
        textWidth="max-w-[32em]"
      >
        This is the room from the top of the page. Ines asked for an upper limit
        on the wait. Type one in, and see what the room does with it.
      </SectionIntro>
      <Playground />
    </section>
  );
}

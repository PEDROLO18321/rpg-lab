import { StepHeading } from "@/components/creation/WizardShell";

export function Intro({ title, text }: { title: string; text: string }) {
  return <StepHeading kicker="Tormenta 20" title={title} lead={text} />;
}

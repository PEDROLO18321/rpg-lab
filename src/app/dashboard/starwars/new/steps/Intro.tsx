import { StepHeading } from "@/components/creation/WizardShell";

export function Intro({ title, text, eyebrow }: { title: string; text: string; eyebrow?: string }) {
  return <StepHeading kicker={eyebrow ?? ""} title={title} lead={text} />;
}

import { PortalTransition } from "@/components/transition/PortalTransition";

// Remonta quando o segmento logo abaixo desta pasta muda; ver PortalTransition.
export default function Template({ children }: { children: React.ReactNode }) {
  return <PortalTransition>{children}</PortalTransition>;
}

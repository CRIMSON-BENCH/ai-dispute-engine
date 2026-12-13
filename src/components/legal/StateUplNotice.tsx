import { stateUplNotice } from "@/lib/legal";
import { UplDisclaimer } from "./UplDisclaimer";

/**
 * Per-state UPL notice (owner's SET 3 choice). Pass the state name; state-specific wording
 * is surfaced for states that register/permit non-lawyer legal help under named programs.
 * Drop this onto state guides and state-specific letter pages in the Features/Look lanes.
 */
export function StateUplNotice({ state, className }: { state: string; className?: string }) {
  return <UplDisclaimer variant="banner" text={stateUplNotice(state)} className={className} />;
}

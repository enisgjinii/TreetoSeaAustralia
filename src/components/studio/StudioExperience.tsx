import { SiteHeader } from "@/components/site/SiteHeader";
import { StudioStage } from "@/components/studio/StudioStage";
import { StudioHydration } from "@/components/studio/StudioHydration";
import { EnquiryDialog } from "@/components/studio/EnquiryDialog";
import { SnapshotDialog } from "@/components/studio/SnapshotDialog";
import { Toaster } from "@/components/studio/Toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

export function StudioExperience() {
  return (
    <TooltipProvider delayDuration={220}>
      <a
        href="#studio"
        className="fixed left-4 top-3 z-[120] -translate-y-20 rounded-full bg-[var(--text)] px-4 py-2 text-[11px] font-medium text-[var(--bg)] transition focus:translate-y-0"
      >
        Skip to the studio
      </a>
      <StudioHydration />
      <SiteHeader />
      <main id="top" className="h-svh overflow-hidden pt-14">
        <StudioStage />
      </main>
      <EnquiryDialog />
      <SnapshotDialog />
      <Toaster />
    </TooltipProvider>
  );
}

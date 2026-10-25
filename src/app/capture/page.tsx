import type { Metadata } from "next";
import { CaptureStage } from "@/components/dev/CaptureStage";

export const metadata: Metadata = {
  title: "Concept capture",
  robots: { index: false, follow: false },
};

export default function CapturePage() {
  return <CaptureStage />;
}

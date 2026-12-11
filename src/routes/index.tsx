import { createFileRoute } from "@tanstack/react-router";
import { FAQ, Features, Footer, Hero, HowItWorks, Navbar, Pricing } from "@/components/clearcut/SiteSections";
import { UploadWorkspace } from "@/components/clearcut/UploadWorkspace";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "ClearCut AI — Remove image backgrounds" },
    { name: "description", content: "Remove image backgrounds with AI and download clean, transparent PNG images." },
    { property: "og:title", content: "ClearCut AI — Remove image backgrounds" },
    { property: "og:description", content: "Upload an image and get a clean transparent PNG in seconds." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  return <div className="app-shell"><Navbar/><main><Hero/><UploadWorkspace/><HowItWorks/><Features/><Pricing/><FAQ/></main><Footer/></div>;
}

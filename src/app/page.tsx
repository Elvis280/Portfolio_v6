import { SharedGalaxyStage } from "@/components/journey/components/SharedGalaxyStage";
import { ScrollChoreography } from "@/components/motion/ScrollChoreography";
import { AwwwardsNavigation } from "@/components/navigation/AwwwardsNavigation";
import { AdditionalProjects } from "@/components/sections/AdditionalProjects";
import { ArchiveFooter } from "@/components/sections/ArchiveFooter";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroAboutStage } from "@/components/sections/HeroAboutStage";
import { JourneySection } from "@/components/sections/JourneySection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ToolboxSection } from "@/components/sections/ToolboxSection";

export default function HomePage() {
  return (
    <>
      <ScrollChoreography>
        <SharedGalaxyStage />
        <HeroAboutStage />
        <ToolboxSection />
        <ProjectsSection />
        <AdditionalProjects />
        <JourneySection />
        <ContactSection />
      </ScrollChoreography>
      <ArchiveFooter />
      <AwwwardsNavigation />
    </>
  );
}

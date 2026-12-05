import GoldDivider from "../components/GoldDivider";
import PageTransition from "../components/PageTransition";
import { usePortfolioData } from "../hooks/usePortfolioData";
import AboutSection from "../sections/AboutSection";
import AchievementsSection from "../sections/AchievementsSection";
import ContactSection from "../sections/ContactSection";
import ExperienceSection from "../sections/ExperienceSection";
import HeroSection from "../sections/HeroSection";
import PatronusSection from "../sections/PatronusSection";
import ProjectsSection from "../sections/ProjectsSection";
import SkillsSection from "../sections/SkillsSection";

/**
 * Main portfolio landing page assembling all animated Wizarding World sections.
 */
export default function HomePage({
  reducedMotion,
  accioActive,
  cursorCoords,
  onCastSpell,
  snitchDocked = true,
  showSnitchGreeting = false,
}) {
  const { projects, skills, experience, usingFallback } = usePortfolioData();

  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <HeroSection
          reducedMotion={reducedMotion}
          accioActive={accioActive}
          cursorCoords={cursorCoords}
          onCastSpell={onCastSpell}
          snitchDocked={snitchDocked}
          showSnitchGreeting={showSnitchGreeting}
        />
        <GoldDivider />
        <AboutSection reducedMotion={reducedMotion} />
        <GoldDivider />
        <SkillsSection skills={skills} reducedMotion={reducedMotion} />
        <GoldDivider />
        <ProjectsSection
          projects={projects}
          usingFallback={usingFallback}
          reducedMotion={reducedMotion}
        />
        <GoldDivider />
        <ExperienceSection experience={experience} reducedMotion={reducedMotion} />
        <GoldDivider />
        <AchievementsSection reducedMotion={reducedMotion} />
        <GoldDivider />
        <PatronusSection reducedMotion={reducedMotion} />
        <GoldDivider />
        <ContactSection reducedMotion={reducedMotion} />
      </main>
    </PageTransition>
  );
}

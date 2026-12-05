import { useTheme } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { ScrollReveal } from "./ScrollReveal";
import { HomeCmsProvider } from "./cms";
import { Navbar } from "./sections/Navbar";
import { Hero } from "./sections/Hero";
import { ResultsTicker } from "./sections/ResultsTicker";
import { Programs } from "./sections/Programs";
import { ResourcesAndPlatforms } from "./sections/ResourcesAndPlatforms";
import { Results } from "./sections/Results";
import { About } from "./sections/About";
import { Features } from "./sections/Features";
import { Pricing } from "./sections/Pricing";
import { Testimonials } from "./sections/Testimonials";
import { Faq } from "./sections/Faq";
import { CtaBanner } from "./sections/CtaBanner";
import { Footer } from "./sections/Footer";

export function HomePage({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const { t } = useTheme();
  const notify = useToast();

  function handleEnroll(programName: string) {
    notify(`Great choice! Create your account to enroll in ${programName}.`);
    onRegister();
  }

  function handleSelectPlan(planName: string) {
    notify(`Great choice! Create your account to get started with the ${planName} plan.`);
    onRegister();
  }

  function explorePrograms() {
    document.querySelector("#programs")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <HomeCmsProvider>
      <div className="overflow-x-clip overscroll-none" style={{ background: t.bgPage }}>
        <Navbar onLogin={onLogin} onRegister={onRegister} />
        <ResultsTicker />

        <Hero onRegister={onRegister} onExplore={explorePrograms} />

        <ScrollReveal><Programs onEnroll={handleEnroll} /></ScrollReveal>
        <ScrollReveal><ResourcesAndPlatforms onLogin={onLogin} onRegister={onRegister} /></ScrollReveal>
        <ScrollReveal><About /></ScrollReveal>
        <ScrollReveal><Features /></ScrollReveal>
        <ScrollReveal><Results /></ScrollReveal>
        <ScrollReveal><Pricing onSelectPlan={handleSelectPlan} /></ScrollReveal>
        <ScrollReveal><Testimonials /></ScrollReveal>
        <ScrollReveal><Faq /></ScrollReveal>
        <ScrollReveal><CtaBanner onRegister={onRegister} /></ScrollReveal>

        <Footer />
      </div>
    </HomeCmsProvider>
  );
}
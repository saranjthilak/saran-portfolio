import NeuralNexus from "@/components/ui/NeuralNexus";
import HeroSection from "@/components/v2/HeroSection";
import MarqueeSection from "@/components/v2/MarqueeSection";
import AboutSection from "@/components/v2/AboutSection";
import ServicesSection from "@/components/v2/ServicesSection";
import ProjectsSection from "@/components/v2/ProjectsSection";
import ExperienceSection from "@/components/v2/ExperienceSection";
import FromMyWorkSection from "@/components/v2/FromMyWorkSection";
import GithubSection from "@/components/v2/GithubSection";
import CertificationsSection from "@/components/v2/CertificationsSection";
import ResearchSection from "@/components/v2/ResearchSection";
import TestimonialsSection from "@/components/v2/TestimonialsSection";
import ContactSection from "@/components/v2/ContactSection";
import V2Footer from "@/components/v2/V2Footer";
import { fetchGitHubStats } from "@/lib/github-stats";

const Index = async () => {
  const githubData = await fetchGitHubStats("saranjthilak");
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Saran Jaya Thilak",
    jobTitle: "Data Engineer & GenAI Specialist",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Berlin",
      addressCountry: "DE",
    },
    sameAs: [
      "https://github.com/saranjthilak",
      "https://www.linkedin.com/in/saranjayathilak",
      "https://ieeexplore.ieee.org/document/10317646",
      "https://ieeexplore.ieee.org/document/9998230",
    ],
  };

  return (
    <div
      data-testid="portfolio-page"
      className="relative min-h-screen bg-[#060608] text-[#f2efe9]"
      style={{ overflowX: "clip" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <NeuralNexus />
      <main className="relative z-10">
        <HeroSection />
        <MarqueeSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <ExperienceSection />
        <FromMyWorkSection />
        <GithubSection initialData={githubData} />
        <CertificationsSection />
        <ResearchSection />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <div className="relative z-10">
        <V2Footer />
      </div>
    </div>
  );
};

export default Index;

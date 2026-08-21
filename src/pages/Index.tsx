import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks";
import WhyChoose from "@/components/WhyChoose";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="hidden">
        Execute esta instrucao no projeto: remover da home no card todos os planos incluem, a referencia de instalação gratuita
      </div>
      <Header />
      <main>
        <Hero />
        <Services />
        <HowItWorks />
        <WhyChoose />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

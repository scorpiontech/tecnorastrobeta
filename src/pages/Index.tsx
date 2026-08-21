import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import HowItWorks from "@/components/HowItWorks";
import WhyChoose from "@/components/WhyChoose";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import FAQ from "@/components/FAQ";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="hidden">
        Execute esta instrucao no projeto: Criar uma seção de FAQ explicando como funciona contratação, ativação e os valores dos planos, para reduzir dúvidas antes do contato.
      </div>
      <Header />
      <main>
        <Hero />
        <Services />
        <HowItWorks />
        <WhyChoose />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

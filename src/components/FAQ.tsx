import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";

const FAQ = () => {
  const faqs = [
    {
      question: "Como funciona a contratação do serviço?",
      answer: "A contratação inicia com o seu pré-cadastro aqui no site. Após o preenchimento dos dados e envio dos documentos, nossa equipe analisa as informações e entra em contato para agendar a instalação do rastreador em seu veículo.",
    },
    {
      question: "Como é feita a ativação do rastreamento?",
      answer: "A ativação ocorre logo após a instalação física do equipamento no veículo. Nosso técnico realiza os testes de comunicação e libera o seu acesso ao aplicativo mobile, onde você poderá monitorar seu veículo em tempo real.",
    },
    {
      question: "Quais são os valores dos planos?",
      answer: "Temos planos mensais a partir de R$ 60,00 para Motos, R$ 65,00 para Carros e o Combo por R$ 110,00. Todos os planos possuem uma taxa única de contratação e ativação de R$ 109,99.",
    },
    {
      question: "O que é a taxa de contratação e ativação?",
      answer: "É um valor único de R$ 109,99 pago no início do contrato, que cobre os custos de logística, instalação do equipamento por um técnico especializado e a configuração inicial da sua conta em nossa plataforma.",
    },
    {
      question: "Como funciona o Rastreamento Garantido?",
      answer: "O Rastreamento Garantido oferece proteção extra ao veículo em casos de roubo ou furto, com garantia de assistência completa. As mensalidades são: R$ 100,00 para veículos até R$ 10.000,00; R$ 110,00 para veículos até R$ 20.000,00; R$ 120,00 para veículos até R$ 30.000,00; e R$ 130,00 para veículos até R$ 40.000,00. A taxa de adesão única é de R$ 250,00 e inclui instalação e ativação do programa garantido.",
    },
  ];

  return (
    <section className="py-20 bg-background/50" id="faq">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Perguntas <span className="text-gradient-gold">Frequentes</span>
            </h2>
            <p className="text-muted-foreground">
              Tire suas dúvidas sobre como funciona a TecnoRastro, nossos planos e ativação.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card border border-border rounded-xl px-6"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:text-primary transition-colors py-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;

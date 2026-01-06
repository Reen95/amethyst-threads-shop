import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: "How long does it take to make a crochet item?",
    answer: "Depending on the complexity, items typically take 3-7 days to complete. Custom orders may take 1-2 weeks. We'll give you an estimated timeline when you place your order."
  },
  {
    question: "Can I request a custom design?",
    answer: "Absolutely! We love custom orders. Simply upload your inspiration images in our 'Share Your Dream Design' section, and we'll work with you to create something unique."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept M-Pesa payments. Once you place an order, we'll share our M-Pesa number and you can complete the payment conveniently."
  },
  {
    question: "Do you deliver nationwide?",
    answer: "Yes! We deliver across Kenya. Nairobi deliveries are typically same-day or next-day. Other regions may take 2-5 business days depending on location."
  },
  {
    question: "What yarn do you use?",
    answer: "We use premium quality yarn that's soft, durable, and machine washable. We can also source specific yarn colors or types for custom orders."
  },
  {
    question: "Can I return or exchange items?",
    answer: "Due to the handmade nature of our products, we don't accept returns. However, if there's an issue with your order, please contact us within 24 hours and we'll make it right!"
  }
];

const FAQ = () => {
  return (
    <section id="faq" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            <HelpCircle className="w-4 h-4" />
            Got Questions?
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to know about ordering your handmade crochet pieces
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-card border border-border rounded-xl px-6 shadow-soft"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Still have questions? */}
        <div className="text-center mt-12">
          <p className="text-muted-foreground mb-4">Still have questions?</p>
          <a
            href="https://api.whatsapp.com/send?phone=254705818258&text=Hi!%20I%20have%20a%20question%20about%20your%20crochet%20products."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300"
          >
            Chat with us on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;

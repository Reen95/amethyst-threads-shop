import { Phone, Instagram, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer id="contact" className="bg-foreground/5 border-t border-border">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {/* Brand */}
          <div className="text-center md:text-left">
            <h3 className="font-display text-2xl font-bold text-foreground mb-4">
              Reen's Crochet
            </h3>
            <p className="text-muted-foreground mb-6">
              Handmade crochet creations made with love in Kenya. Each piece is unique and crafted with premium quality yarn.
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
              <Heart className="w-4 h-4 text-accent fill-accent" />
              <span>Made with love</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="text-center">
            <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              <a href="#shop" className="text-muted-foreground hover:text-primary transition-colors">
                Shop Collection
              </a>
              <a href="#upload" className="text-muted-foreground hover:text-primary transition-colors">
                Custom Orders
              </a>
              <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                About Us
              </a>
              <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">
                Contact
              </a>
            </nav>
          </div>

          {/* Contact & Social */}
          <div className="text-center md:text-right">
            <h4 className="font-semibold text-foreground mb-4">Connect With Us</h4>
            <div className="flex flex-col gap-4">
              {/* WhatsApp Business */}
              <a
                href="https://api.whatsapp.com/send?phone=254705818258&text=Hi!%20I'm%20interested%20in%20your%20crochet%20products."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center md:justify-end gap-3 text-muted-foreground hover:text-primary transition-colors group"
              >
                <Phone className="w-5 h-5" />
                <span>0705 818 258 (WhatsApp Business)</span>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com/reens_crochet_closet"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center md:justify-end gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Instagram className="w-5 h-5" />
                <span>@reens_crochet_closet</span>
              </a>

              {/* TikTok */}
              <a
                href="https://tiktok.com/@reen8926"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center md:justify-end gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
                <span>@reen 8926</span>
              </a>
            </div>

            {/* Social Icons */}
            <div className="flex justify-center md:justify-end gap-3 mt-6">
              <a
                href="https://api.whatsapp.com/send?phone=254705818258&text=Hi!%20I'm%20interested%20in%20your%20crochet%20products."
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary rounded-full flex items-center justify-center transition-all duration-300"
                aria-label="WhatsApp Business"
              >
                <Phone className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com/reens_crochet_closet"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary rounded-full flex items-center justify-center transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://tiktok.com/@reen8926"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary rounded-full flex items-center justify-center transition-all duration-300"
                aria-label="TikTok"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} Reen's Crochet. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

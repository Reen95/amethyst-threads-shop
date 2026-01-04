import { Camera } from 'lucide-react';

const Hero = () => {
  return (
    <section className="pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left animate-fade-in">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Handmade with Love 💜
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
              Beautiful <span className="text-primary">Crochet</span> Creations
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl mb-8 max-w-lg mx-auto lg:mx-0">
              Discover unique, handcrafted crochet pieces made with premium yarn and endless creativity. Each piece tells a story.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a
                href="#shop"
                className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 shadow-soft hover:shadow-hover"
              >
                Shop Collection
              </a>
              <a
                href="https://wa.me/254705818258"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 bg-secondary text-secondary-foreground font-semibold rounded-xl hover:bg-secondary/80 transition-all duration-300"
              >
                Custom Orders
              </a>
            </div>
          </div>

          {/* Placeholder for Your Photos */}
          <div className="relative flex justify-center items-center">
            <div className="relative w-full max-w-lg">
              {/* Main Placeholder */}
              <div className="relative z-10 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="w-full rounded-3xl shadow-card aspect-[4/3] bg-gradient-to-br from-primary/20 to-accent/20 flex flex-col items-center justify-center border-2 border-dashed border-primary/30">
                  <Camera className="w-16 h-16 text-primary/50 mb-4" />
                  <p className="text-primary/70 font-medium text-center px-4">Add your hero image via Product Manager</p>
                </div>
              </div>
              
              {/* Secondary Placeholder */}
              <div 
                className="absolute -bottom-8 -right-4 md:-right-12 w-40 md:w-52 z-20 animate-fade-in" 
                style={{ animationDelay: '0.4s' }}
              >
                <div className="w-full rounded-2xl shadow-hover aspect-[3/4] border-4 border-card bg-gradient-to-br from-accent/20 to-primary/20 flex flex-col items-center justify-center">
                  <Camera className="w-8 h-8 text-primary/50 mb-2" />
                  <p className="text-primary/70 text-xs text-center px-2">Your photo</p>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-accent/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

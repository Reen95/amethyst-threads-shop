import heroModel2 from '@/assets/hero-model-2.jpg';

const About = () => {
  const aboutImage = heroModel2;

  return (
    <section id="about" className="py-16 md:py-24 bg-lavender-dark">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative order-2 lg:order-1">
            <div className="relative max-w-md mx-auto">
              <div className="relative">
                <img
                  src={aboutImage}
                  alt="About Reen's Crochet"
                  className="w-full rounded-3xl shadow-card aspect-square object-cover"
                  loading="lazy"
                />
              </div>

              <div className="absolute -bottom-6 -right-6 bg-card p-6 rounded-2xl shadow-hover">
                <p className="font-display text-4xl font-bold text-primary">5+</p>
                <p className="text-muted-foreground text-sm">Years of Crafting</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2 text-center lg:text-left">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Our Story
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
              Crafted With Passion &amp; Purpose
            </h2>
            <p className="text-muted-foreground text-lg mb-6">
              Welcome to Reen&apos;s Crochet! I&apos;m Reen, and I&apos;ve been creating beautiful handmade crochet pieces for over 5 years. What started as a hobby has grown into a passion for crafting unique, high-quality items.
            </p>
            <p className="text-muted-foreground text-lg mb-8">
              Each piece is made with love, attention to detail, and premium quality yarn. I specialize in creating trendy tops, dresses, bags, and accessories that make you stand out.
            </p>

            {/* Features */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">✨</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Handmade</h4>
                  <p className="text-muted-foreground text-sm">Each piece crafted by hand</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">🧶</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Quality Yarn</h4>
                  <p className="text-muted-foreground text-sm">Premium materials only</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">💜</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Custom Orders</h4>
                  <p className="text-muted-foreground text-sm">Made to your preferences</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary">🚚</span>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Delivery</h4>
                  <p className="text-muted-foreground text-sm">Countrywide shipping</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;

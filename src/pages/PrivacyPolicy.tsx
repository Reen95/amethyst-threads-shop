import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Shield, Lock, Eye, Trash2, Mail, MapPin } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-6">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Privacy Policy
            </h1>
            <p className="text-muted-foreground">
              Last updated: January 2026
            </p>
          </div>

          {/* Content */}
          <div className="space-y-8 text-foreground">
            {/* Introduction */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <h2 className="font-display text-xl font-semibold mb-4">Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">
                Welcome to Reen's Crochet. We respect your privacy and are committed to protecting your personal data. 
                This privacy policy explains how we collect, use, and safeguard your information when you visit our website 
                and make purchases from our store.
              </p>
            </section>

            {/* Data We Collect */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <Eye className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">Information We Collect</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <div>
                  <h3 className="font-medium text-foreground mb-2">Personal Information</h3>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Name (for order delivery)</li>
                    <li>Phone number (for order updates and delivery coordination)</li>
                    <li>Email address (for order confirmations and newsletters, if subscribed)</li>
                    <li>Delivery address (for shipping your orders)</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">Order Information</h3>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Products purchased</li>
                    <li>Order history and status</li>
                    <li>Custom order requests and uploaded images</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* How We Use Data */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">How We Use Your Information</h2>
              </div>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-2">
                <li>Process and fulfill your orders</li>
                <li>Send order status updates via email or SMS</li>
                <li>Coordinate delivery with our shipping partners</li>
                <li>Respond to your inquiries and custom order requests</li>
                <li>Send promotional emails (only if you've subscribed to our newsletter)</li>
                <li>Improve our products and services</li>
              </ul>
            </section>

            {/* Data Protection */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">Data Protection</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We implement appropriate security measures to protect your personal data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-2">
                <li>Secure, encrypted database storage</li>
                <li>Row-level security policies restricting data access</li>
                <li>Admin-only access to customer information</li>
                <li>Secure payment processing through M-Pesa</li>
              </ul>
            </section>

            {/* Your Rights */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <Trash2 className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">Your Rights</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You have the following rights regarding your personal data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-2">
                <li><strong>Access:</strong> Request a copy of your personal data</li>
                <li><strong>Correction:</strong> Request correction of inaccurate data</li>
                <li><strong>Deletion:</strong> Request deletion of your data (subject to legal requirements)</li>
                <li><strong>Unsubscribe:</strong> Opt-out of marketing communications at any time</li>
              </ul>
            </section>

            {/* Third Parties */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <h2 className="font-display text-xl font-semibold mb-4">Third-Party Services</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We may share your information with:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-2">
                <li><strong>M-Pesa:</strong> For processing payments (you pay directly via M-Pesa)</li>
                <li><strong>Delivery Partners:</strong> For shipping your orders</li>
                <li><strong>Email Services:</strong> For sending order confirmations</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                We do not sell, rent, or trade your personal information to third parties for marketing purposes.
              </p>
            </section>

            {/* Cookies */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <h2 className="font-display text-xl font-semibold mb-4">Cookies & Local Storage</h2>
              <p className="text-muted-foreground leading-relaxed">
                We use browser local storage to remember your theme preference (light/dark mode) and shopping cart contents. 
                This data stays on your device and is not transmitted to our servers.
              </p>
            </section>

            {/* Contact */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">Contact Us</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you have questions about this privacy policy or wish to exercise your rights, contact us:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>Instagram: @reens_crochet_closet</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Kenya</span>
                </p>
              </div>
            </section>

            {/* Updates */}
            <section className="bg-card rounded-xl p-6 border border-border">
              <h2 className="font-display text-xl font-semibold mb-4">Policy Updates</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this privacy policy from time to time. Any changes will be posted on this page with an 
                updated revision date. We encourage you to review this policy periodically.
              </p>
            </section>
          </div>

          {/* Back to Home */}
          <div className="text-center mt-12">
            <a 
              href="/" 
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-medium"
            >
              ← Back to Shop
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
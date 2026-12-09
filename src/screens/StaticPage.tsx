import PageHero from "../components/PageHero";
import Icon from "../icons";

interface StaticArticle {
  n: string;
  title: string;
  items?: string[];
  text?: string;
}

interface StaticContent {
  title: string;
  sub: string;
  icon: string;
  body: string[];
  updated?: string;
  introTitle?: string;
  intro?: string;
  articles?: StaticArticle[];
}

const CONTENT: Record<string, StaticContent> = {
  about: { title: "About FreshCart", sub: "Your one-stop shop for fresh products", icon: "fas:seedling", body: ["FreshCart started with one simple idea: groceries should be fresh, affordable and delivered fast.", "Today we serve thousands of customers with products across electronics, fashion, beauty, home and groceries.", "We work with trusted brands and local suppliers to keep quality high and prices fair."] },
  contact: { title: "Contact Us", sub: "We are here to help 24/7", icon: "fas:headset", body: ["Call us on +1 (800) 123-4567", "Email: support@freshcart.com", "Address: 123 Commerce Street, New York, NY 10001"] },
  deals: { title: "Today's Deals", sub: "The best offers picked for you", icon: "fas:tags", body: ["Use code ORGANIC40 for 40% off selected organic fruits.", "New arrivals get 25% off with code FRESH25.", "Deals refresh every day, so check back often."] },
  "track-order": { title: "Track Your Order", sub: "See where your order is right now", icon: "fas:truck-fast", body: ["Sign in and open My Orders to see the live status of every order.", "You can also open any order to see its items, address and payment status."] },
  delivery: { title: "Delivery Information", sub: "Fast and free delivery", icon: "fas:truck", body: ["Free shipping on orders over 500 EGP.", "Same-day delivery is available in most areas for orders placed before 2 PM.", "Delivery usually takes 2 to 5 business days."] },
  help: { title: "Help Center", sub: "Answers to common questions", icon: "fas:circle-question", body: ["How do I track my order? Open My Orders after signing in.", "How do I return an item? Contact support within 14 days of delivery.", "How do I change my password? Go to Profile then Change password."] },
  shipping: { title: "Shipping Info", sub: "How we ship your orders", icon: "fas:truck-fast", body: ["Orders are packed within 24 hours.", "Shipping is free for orders above 500 EGP.", "You will receive a confirmation once your order ships."] },
  returns: { title: "Returns & Refunds", sub: "Easy 14-day returns", icon: "fas:arrow-rotate-left", body: ["Return any unused item within 14 days for a full refund.", "Keep the original packaging.", "Refunds are processed within 5 business days."] },
  privacy: {
    title: "Privacy Policy",
    sub: "Your Privacy Matters",
    icon: "fas:shield-halved",
    updated: "Last updated: February 2026",
    body: [],
    introTitle: "Your Privacy Matters",
    intro: "This Privacy Policy describes how FreshCart collects, uses, and protects your personal information when you use our services. We are committed to ensuring that your privacy is protected.",
    articles: [
      { n: "ARTICLE 1", title: "Information We Collect", items: ["1.1 Personal Data: Name, email address, phone number, and shipping address.", "1.2 Payment Data: Credit card information processed securely through our payment providers.", "1.3 Technical Data: IP address, browser type, device information, and access times.", "1.4 Usage Data: Pages viewed, products browsed, and actions taken within our platform."] },
      { n: "ARTICLE 2", title: "How We Use Your Information", items: ["2.1 To process and fulfill your orders.", "2.2 To send order confirmations and shipping updates.", "2.3 To provide customer support and respond to inquiries.", "2.4 To improve our products, services, and user experience.", "2.5 To send promotional communications (with your consent)."] },
      { n: "ARTICLE 3", title: "Data Protection", items: ["3.1 We implement industry-standard encryption (SSL/TLS) for all data transfers.", "3.2 Payment information is processed by PCI-compliant payment providers.", "3.3 We conduct regular security audits and vulnerability assessments.", "3.4 Access to personal data is restricted to authorized personnel only."] },
      { n: "ARTICLE 4", title: "Information Sharing", items: ["4.1 We do not sell, trade, or rent your personal information to third parties.", "4.2 We may share data with trusted service providers who assist in our operations.", "4.3 We may disclose information when required by law or to protect our rights."] },
      { n: "ARTICLE 5", title: "Your Rights", items: ["5.1 Access: Request a copy of your personal data.", "5.2 Rectification: Request correction of inaccurate data.", "5.3 Erasure: Request deletion of your personal data.", "5.4 Portability: Request your data in a portable format.", "5.5 Opt-out: Unsubscribe from marketing communications at any time."] },
      { n: "ARTICLE 6", title: "Cookies", items: ["6.1 We use cookies to enhance your browsing experience and remember preferences.", "6.2 You can control cookie settings through your browser preferences.", "6.3 Disabling cookies may affect the functionality of certain features."] },
      { n: "ARTICLE 7", title: "Data Retention", text: "We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, or as required by law. Account data is deleted within 30 days of account closure upon request." },
      { n: "ARTICLE 8", title: "Contact Us", text: "If you have any questions about this Privacy Policy, please contact us at support@freshcart.com" },
    ],
  },
  terms: {
    title: "Terms of Service",
    sub: "Important Notice",
    icon: "fas:box",
    updated: "Last updated: February 2026",
    body: [],
    introTitle: "Important Notice",
    intro: "By accessing and using FreshCart, you accept and agree to be bound by the terms and provisions of this agreement. Please read these terms carefully before using our services.",
    articles: [
      { n: "ARTICLE 1", title: "Acceptance of Terms", items: ["1.1 By accessing or using the Service, you acknowledge that you have read, understood, and agree to be bound by these Terms.", "1.2 If you do not agree to these Terms, you must not access or use the Service.", "1.3 We reserve the right to modify these Terms at any time, and such modifications shall be effective immediately upon posting."] },
      { n: "ARTICLE 2", title: "User Eligibility", items: ["2.1 The Service is intended for users who are at least eighteen (18) years of age.", "2.2 By using the Service, you represent and warrant that you are of legal age to form a binding contract.", "2.3 If you are accessing the Service on behalf of a legal entity, you represent that you have the authority to bind such entity."] },
      { n: "ARTICLE 3", title: "Account Registration", items: ["3.1 You may be required to create an account to access certain features of the Service.", "3.2 You agree to provide accurate, current, and complete information during registration.", "3.3 You are solely responsible for maintaining the confidentiality of your account credentials.", "3.4 You agree to notify us immediately of any unauthorized use of your account."] },
      { n: "ARTICLE 4", title: "Orders and Payments", items: ["4.1 All orders placed through the Service are subject to acceptance and availability.", "4.2 Prices are subject to change without notice prior to order confirmation.", "4.3 Payment must be made in full at the time of purchase through approved payment methods.", "4.4 We reserve the right to refuse or cancel any order at our sole discretion."] },
      { n: "ARTICLE 5", title: "Shipping and Delivery", items: ["5.1 Shipping times are estimates only and are not guaranteed.", "5.2 Risk of loss and title for items purchased pass to you upon delivery to the carrier.", "5.3 We are not responsible for delays caused by carriers, customs, or other factors beyond our control."] },
      { n: "ARTICLE 6", title: "Returns and Refunds", items: ["6.1 Our return policy allows returns within 14 days of delivery for most items.", "6.2 Products must be unused and in original packaging.", "6.3 Refunds will be processed within 5-7 business days after receiving the returned item."] },
      { n: "ARTICLE 7", title: "Limitation of Liability", text: "To the maximum extent permitted by applicable law, FreshCart shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly." },
      { n: "ARTICLE 8", title: "Contact Us", text: "If you have any questions about these Terms, please contact us at support@freshcart.com" },
    ],
  },
  cookies: { title: "Cookie Policy", sub: "How we use cookies", icon: "fas:circle-question", body: ["We use cookies to keep you signed in and remember your cart.", "You can clear cookies from your browser at any time.", "Disabling cookies may affect some features."] },
};

export default function StaticPage({ page }: { page: string }) {
  const c = CONTENT[page] || CONTENT.about;
  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero icon={c.icon} crumbs={[{ label: c.title }]} title={c.title} subtitle={c.sub} />
      <div className="container mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-3xl mx-auto space-y-4">
          {c.updated && <p className="text-sm text-gray-500">{c.updated}</p>}
          {c.introTitle && <h2 className="text-xl font-bold text-gray-900 pt-2">{c.introTitle}</h2>}
          {c.intro && <p className="text-gray-600 leading-relaxed">{c.intro}</p>}
          {c.articles?.map((article) => (
            <div key={article.n} className="pt-4 space-y-3">
              <p className="text-xs font-bold tracking-widest text-primary-600">{article.n}</p>
              <h3 className="text-lg font-bold text-gray-900">{article.title}</h3>
              {article.items?.map((item) => <p key={item} className="text-gray-600 leading-relaxed">{item}</p>)}
              {article.text && <p className="text-gray-600 leading-relaxed">{article.text}</p>}
            </div>
          ))}
          {c.body.map((t, i) => <p key={i} className="text-gray-600 leading-relaxed">{t}</p>)}
          {c.articles ? (
            <div className="flex items-center justify-between gap-4 pt-4 border-t border-gray-100">
              <a href="/" className="text-gray-600 font-semibold hover:text-primary-700">Back to Home</a>
              <a href={page === "privacy" ? "/terms" : "/privacy"} className="inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700">
                {page === "privacy" ? "View Terms of Service" : "View Privacy Policy"}
                <Icon name="fas:arrow-right" />
              </a>
            </div>
          ) : (
            <a href="/products" className="inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700 pt-2">Start shopping<Icon name="fas:arrow-right" /></a>
          )}
        </div>
      </div>
    </div>
  );
}

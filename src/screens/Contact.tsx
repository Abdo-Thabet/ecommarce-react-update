import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Icon from "../icons";
import PageHero from "../components/PageHero";
import { useApp } from "../store/AppContext";
import { contactSchema, type ContactValues } from "../lib/validation";

export default function Contact() {
  const { toast } = useApp();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSend = (values: ContactValues) => {
    toast("Thanks " + values.name.split(" ")[0] + ", your message has been sent. We reply within 24 hours.");
    reset();
  };
  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero py="py-10 sm:py-14" icon="fas:headset" crumbs={[{ label: "Contact Us" }]} title="Contact Us" subtitle="We'd love to hear from you. Get in touch with our team." />
      <div className="container mx-auto px-4 py-12">
<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
<div className="lg:col-span-1 space-y-6">
<div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
<div className="flex items-start gap-4">
<div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
<Icon name="fas:phone" />
</div>
<div>
<h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
<p className="text-gray-500 text-sm mb-2">Mon-Fri from 8am to 6pm</p>
<a href="tel:+18001234567" className="text-primary-600 font-medium hover:underline">+1 (800) 123-4567</a>
</div>
</div>
</div>
<div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
<div className="flex items-start gap-4">
<div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
<Icon name="fas:envelope" />
</div>
<div>
<h3 className="font-semibold text-gray-900 mb-1">Email</h3>
<p className="text-gray-500 text-sm mb-2">We'll respond within 24 hours</p>
<a href="mailto:support@freshcart.com" className="text-primary-600 font-medium hover:underline">support@freshcart.com</a>
</div>
</div>
</div>
<div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
<div className="flex items-start gap-4">
<div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
<Icon name="fas:location-dot" />
</div>
<div>
<h3 className="font-semibold text-gray-900 mb-1">Office</h3>
<p className="text-gray-500 text-sm">123 Commerce Street<br />New York, NY 10001<br />United States</p>
</div>
</div>
</div>
<div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
<div className="flex items-start gap-4">
<div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
<Icon name="fas:clock" />
</div>
<div>
<h3 className="font-semibold text-gray-900 mb-1">Business Hours</h3>
<p className="text-gray-500 text-sm">Monday - Friday: 8am - 6pm<br />Saturday: 9am - 4pm<br />Sunday: Closed</p>
</div>
</div>
</div>
<div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
<h3 className="font-semibold text-gray-900 mb-4">Follow Us</h3>
<div className="flex items-center gap-3">
<a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-primary-600 hover:text-white transition-colors">
<Icon name="fab:facebook-f" />
</a>
<a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-primary-600 hover:text-white transition-colors">
<Icon name="fab:twitter" />
</a>
<a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-primary-600 hover:text-white transition-colors">
<Icon name="fab:instagram" />
</a>
<a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-primary-600 hover:text-white transition-colors">
<Icon name="fab:linkedin-in" />
</a>
</div>
</div>
</div>
<div className="lg:col-span-2">
<div className="bg-white rounded-2xl border border-gray-100 p-6 lg:p-8 shadow-sm">
<div className="flex items-center gap-3 mb-6">
<div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
<Icon name="fas:headset" />
</div>
<div>
<h2 className="text-xl font-bold text-gray-900">Send us a Message</h2>
<p className="text-gray-500 text-sm">Fill out the form and we'll get back to you</p>
</div>
</div>
<form className="space-y-5" onSubmit={handleSubmit(onSend)} noValidate>
<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
<div>
<label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
<input type="text" id="name" placeholder="John Doe" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" aria-invalid={errors.name ? "true" : "false"} {...register("name")} />
{errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
</div>
<div>
<label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
<input type="email" id="email" placeholder="john@example.com" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" aria-invalid={errors.email ? "true" : "false"} {...register("email")} />
{errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
</div>
</div>
<div>
<label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
<select id="subject" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all bg-white" {...register("subject")}>
<option>Select a subject</option>
<option value="general">General Inquiry</option>
<option value="order">Order Support</option>
<option value="shipping">Shipping Question</option>
<option value="returns">Returns &amp; Refunds</option>
<option value="product">Product Information</option>
<option value="feedback">Feedback &amp; Suggestions</option>
<option value="other">Other</option>
</select>
</div>
<div>
<label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">Message</label>
<textarea id="message" rows={5} placeholder="How can we help you?" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none" aria-invalid={errors.message ? "true" : "false"} {...register("message")}>
</textarea>
{errors.message && <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>}
</div>
<button type="submit" className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-primary-600/20">
<Icon name="fas:paper-plane" />Send Message</button>
</form>
</div>
<div className="mt-6 bg-primary-50 rounded-2xl p-6 border border-primary-100">
<div className="flex items-start gap-4">
<div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm">
<Icon name="fas:circle-question" />
</div>
<div>
<h3 className="font-semibold text-gray-900 mb-1">Looking for quick answers?</h3>
<p className="text-gray-600 text-sm mb-3">Check out our Help Center for frequently asked questions about orders, shipping, returns, and more.</p>
<a className="text-primary-600 font-medium text-sm hover:underline inline-flex items-center gap-1" href="/help">Visit Help Center →</a>
</div>
</div>
</div>
</div>
</div>
</div>
    </div>
  );
}

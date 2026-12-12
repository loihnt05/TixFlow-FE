"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Mail, Phone, Send } from "lucide-react";

const ARTICLE_LINKS = [
  { href: "/articles", label: "Latest Stories" },
  { href: "/articles?tab=organizer", label: "Organizer Guides" },
  { href: "/articles?category=Marketing", label: "Event Marketing" },
  { href: "/articles?category=Technology", label: "Tech & Insights" },
];

export function FooterLinkColumns({
  isCustomer,
  isOrganizer,
  isAdmin,
}: {
  isCustomer: boolean;
  isOrganizer: boolean;
  isAdmin: boolean;
}) {
  return (
    <div className="lg:col-span-3 grid grid-cols-2 gap-6">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">TixFlow</h3>
        <ul className="space-y-2.5 text-xs text-gray-400">
          <li>
            <Link href="/events" className="hover:text-white transition-colors">
              Explore Events
            </Link>
          </li>
          <li>
            <Link href="/events?filter=store" className="hover:text-white transition-colors">
              Store
            </Link>
          </li>
          {isOrganizer && (
            <li>
              <Link href="/organizer" className="hover:text-white transition-colors">
                For Organizers
              </Link>
            </li>
          )}
          {isOrganizer && (
            <li>
              <Link
                href="/organizer/events/create"
                className="hover:text-white transition-colors"
              >
                Create Event
              </Link>
            </li>
          )}
          {isCustomer && (
            <li>
              <Link href="/account/tickets" className="hover:text-white transition-colors">
                My Tickets
              </Link>
            </li>
          )}
          {isAdmin && (
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                Admin Dashboard
              </Link>
            </li>
          )}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Articles</h3>
        <ul className="space-y-2.5 text-xs text-gray-400">
          {ARTICLE_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function FooterNewsletterSupport() {
  const [subscribedEmail, setSubscribedEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (subscribedEmail.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribedEmail("");
      }, 3000);
    }
  };

  return (
    <div className="lg:col-span-4 space-y-4">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-2">
          Subscribe for Updates
        </h3>
        <p className="text-xs text-gray-400 mb-3">
          Be the first to know about trending concerts, summits, festivals, and exclusive ticket presales.
        </p>

        <form onSubmit={handleSubscribe} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="email"
              required
              value={subscribedEmail}
              onChange={(e) => setSubscribedEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full h-10 px-3.5 text-xs rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-[#ef5360] focus:bg-white/15"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-[#ef5360] hover:bg-[#ec3746] text-white font-bold text-xs flex items-center justify-center transition-colors"
            aria-label="Subscribe"
          >
            {subscribed ? <CheckCircle2 size={16} /> : <Send size={15} />}
          </button>
        </form>
        {subscribed && (
          <p className="text-[11px] text-emerald-400 mt-1.5 flex items-center gap-1">
            <CheckCircle2 size={12} /> Thank you for subscribing to TixFlow!
          </p>
        )}
      </div>

      <div className="pt-2 text-xs text-gray-300 space-y-1.5 border-t border-white/10">
        <p className="text-gray-400">Have questions or suggestions? Contact our team:</p>
        <div className="flex items-center gap-2">
          <Mail size={13} className="text-[#ef5360]" />
          <a href="mailto:support@tixflow.com" className="text-white hover:underline">
            support@tixflow.com
          </a>
        </div>
        <div className="flex items-center gap-2">
          <Phone size={13} className="text-[#ef5360]" />
          <span className="text-white">Call Center: 02 038 5150</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={13} className="text-[#ef5360]" />
          <span className="text-gray-400">Monday - Friday: 10:00 - 18:00 (UTC+7)</span>
        </div>
      </div>
    </div>
  );
}

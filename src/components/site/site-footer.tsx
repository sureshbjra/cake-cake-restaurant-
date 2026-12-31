import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { MughalLogo } from "@/components/mughlai-ornaments";
import { SITE, whatsappLink } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer id="visit" className="relative overflow-hidden bg-[#1d0e0a] pb-28 text-[#faf1e6] sm:pb-10">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-16 sm:px-8 md:grid-cols-3">
        <div>
          <MughalLogo light />
          <p className="mt-5 font-serif text-2xl text-[#f2a922] italic">{SITE.tagline}</p>
          <p className="mt-2 text-sm tracking-[0.3em] text-[#faf1e6]/60 uppercase">{SITE.motto}</p>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">Visit us</h2>
          <p className="flex items-start gap-3 text-[#faf1e6]/85">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#f2a922]" aria-hidden />
            <span>
              Cake &amp; Cake
              <br />
              {SITE.address}
            </span>
          </p>
          {SITE.hours && <p className="text-[#faf1e6]/85">{SITE.hours}</p>}
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">Order &amp; enquiries</h2>
          <a href={SITE.phoneHref} className="flex items-center gap-3 text-lg font-semibold hover:text-[#f2a922]">
            <Phone className="h-5 w-5 text-[#f2a922]" aria-hidden /> {SITE.phone}
          </a>
          <a
            href={whatsappLink("Hi Cake & Cake, I'd like to place an order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-lg font-semibold hover:text-[#f2a922]"
          >
            <MessageCircle className="h-5 w-5 text-[#f2a922]" aria-hidden /> WhatsApp us
          </a>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link href="/menu" className="rounded-full border border-white/15 px-4 py-2 hover:border-[#f2a922]">
              Full menu
            </Link>
            <Link href="/lucky-draw" className="rounded-full border border-white/15 px-4 py-2 hover:border-[#f2a922]">
              Lucky draw
            </Link>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-14 max-w-7xl px-5 text-xs text-[#faf1e6]/40 sm:px-8">
        © {new Date().getFullYear()} Cake &amp; Cake, Nithiravilai. Prices in Indian rupees.
      </p>
    </footer>
  );
}

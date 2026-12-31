import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Cake & Cake, Nithiravilai | Order Arabic Mandi, Biryani, Shakes & Juices Online",
  description:
    "Cake & Cake restaurant and juice bar, opposite Pius Hospital, Nithiravilai. Order Arabic mandi, alfaham, biryani, shawarma, milk shakes, mojitos and fresh juices online. Call 72005 45098.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-50 rounded-full bg-[#4a0e14] px-5 py-2.5 text-xs font-semibold text-[#faf1e6] shadow-lg"
        >
          Skip to main content
        </a>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}

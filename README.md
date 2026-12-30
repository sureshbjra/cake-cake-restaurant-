# ROSSO — Luxury Italian Restaurant

Editorial fine-dining website inspired by deep oxblood burgundy (`#4A1410` – `#3A0D0A`) and warm ivory (`#F3EFE6`), built with **Next.js 16 (App Router, TypeScript, React 19)**, **Tailwind CSS v4**, **GSAP (`ScrollTrigger`)**, **Lenis**, **Framer Motion**, **React Hook Form**, and **Zod**.

## Sections

- **Section 01 (`#hero`):** Deep burgundy full-bleed hero with rotated `SECTION 01` rail, stacked `Playfair Display` display headline (`LOVE AT FIRST TWIRL.`), cream pill CTA (`EXPLORE THE MENU →`), seamless twirled-spaghetti studio photograph, and horizontal slide indicator dots with Pause/Play control.
- **Section 02 (`#signature`):** Smooth scroll transition into warm cream (`#F3EFE6`) with centered serif statement, scroll-parallax matte ceramic truffle tagliatelle bowl, and highlight strip.
- **Section 03 (`#menu`):** Editorial fine-dining menu with animated category underline tabs and live search overlay triggered from the header Search pill.
- **Section 04 (`#reserve`):** Accessible table reservation form (`react-hook-form` + `zod`) with seating radio options and live status confirmation.

## Getting Started

```bash
npm install
npm run dev
```

## Static Export (GitHub Pages)

Automated deployment runs via `.github/workflows/deploy.yml` on every push to `main`.

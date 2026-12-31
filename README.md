# Cake & Cake Restaurant

Royal Mughlai / North Indian fine-dining and online food-ordering website for **Cake & Cake Restaurant**, built with **Next.js 16 (App Router, TypeScript, React 19)**, **Tailwind CSS v4**, **Framer Motion**, **Lenis**, **Zustand**, **React Hook Form**, and **Zod**.

## Features

- **3D Hero:** A spinning 3D copper platter (React Three Fiber) carrying the hero photograph, with a gold rim, orbiting rings, floating spices and gold sparkles. It follows the mouse and tilts as you scroll. three.js loads lazily after first paint; the photo is shown instead for reduced motion, data saver or no WebGL.
- **GSAP Scroll Animations:** Masked word-by-word headline reveals (SplitText), a pinned horizontal "Signature Dishes" journey on desktop (swipe row on mobile), scroll-velocity marquee bands, rotating mandalas, a 3D-turning biryani handi, a self-drawing heritage timeline, 3D flip-in review cards, zooming photos and a circle-reveal reservation band.
- **Motion:** Framer Motion 3D tilt cards with glare, animated category pill, layout-animated menu filter, scroll progress bar, glass header that shrinks on scroll.
- **Smooth scrolling:** Lenis driven by the GSAP ticker so ScrollTrigger stays in sync.
- **Menu & Cart:** 8 categories, quantity steppers and an accessible native `<dialog>` cart drawer.
- **Table Reservations:** Native `<dialog>` modal with `react-hook-form` + `zod` validation.
- **Accessible & fast:** Respects `prefers-reduced-motion`, WebP images, lazy-loaded media.

## Contact details

Fill in `RESTAURANT_INFO` in `src/data/mughlai-data.ts` (address, phone, hours, map and social links). Empty fields are hidden on the site.

## Getting Started

```bash
npm install
npm run dev
```

## GitHub Pages Deployment

Pushes to `main` automatically build and deploy static output via `.github/workflows/deploy.yml`.

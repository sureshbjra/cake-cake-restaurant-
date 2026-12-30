# Cake & Cake Restaurant

Modern, interactive 3D website for **Cake & Cake Restaurant** built with **Next.js 16 (App Router, TypeScript, React 19)**, **Tailwind CSS v4**, and **Shadcn UI** architecture.

## Tech Stack

- **Framework:** Next.js 16, React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Shadcn UI (`components.json`, `cva`, `clsx`, `tailwind-merge`), Lucide React
- **3D Showcase:** Three.js, React Three Fiber (v9+), `@react-three/drei`
- **Motion & Scroll:** GSAP (`@gsap/react`, `ScrollTrigger`), Lenis smooth scrolling, Framer Motion
- **Forms & Validation:** React Hook Form, Zod, `@hookform/resolvers`
- **State Management:** Zustand (syncs 3D cake flavours and Order Box drawer)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm start
```

## Notes

- All `<Canvas>` components run inside `'use client'` modules and are lazy-loaded via `next/dynamic ({ ssr: false })`.
- `transpilePackages` in `next.config.ts` includes `three`, `@react-three/fiber`, and `@react-three/drei`.
- Motion respects `prefers-reduced-motion` and includes an explicit pause/play control for the 3D rotation.
- Update the sample address, phone number, menu items, and connect the reservation form to your backend / email API inside `src/data/bakery-data.ts` and `src/components/order-form-section.tsx`.

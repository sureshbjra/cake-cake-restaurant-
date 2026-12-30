"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarDays, CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const reserveSchema = z.object({
  seating: z.enum(["dining-room", "chefs-counter", "private-table"]),
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters)."),
  phone: z
    .string()
    .trim()
    .regex(
      /^[+]?[\d\s()-]{8,15}$/,
      "Enter a valid phone number (8 to 15 digits)."
    ),
  email: z
    .string()
    .trim()
    .email("Enter an email address in the format you@example.com.")
    .optional()
    .or(z.literal("")),
  preferredDate: z
    .string()
    .trim()
    .min(1, "Please choose your preferred evening."),
  notes: z.string().trim().max(400).optional(),
});

type ReserveValues = z.infer<typeof reserveSchema>;

const SEATING_OPTIONS = [
  { value: "dining-room" as const, label: "Main Dining Room", hint: "Candlelit tables" },
  { value: "chefs-counter" as const, label: "Chef’s Counter", hint: "Open pasta kitchen" },
  { value: "private-table" as const, label: "Private Wine Room", hint: "Groups of 6–12" },
];

export function OrderFormSection() {
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReserveValues>({
    resolver: zodResolver(reserveSchema),
    mode: "onTouched",
    defaultValues: {
      seating: "dining-room",
      fullName: "",
      phone: "",
      email: "",
      preferredDate: "",
      notes: "",
    },
  });

  const onSubmit = async (data: ReserveValues) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const code = `RS-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmation(`${code} — ${data.fullName}`);
    reset();
  };

  const onInvalid = (formErrors: typeof errors) => {
    const fields: (keyof ReserveValues)[] = [
      "fullName",
      "phone",
      "email",
      "preferredDate",
    ];
    const first = fields.find((f) => Boolean(formErrors[f]));
    if (first) setFocus(first);
  };

  return (
    <section
      id="reserve"
      className="relative scroll-mt-20 border-t border-[#1e1916]/12 bg-[#f3efe6] text-[#1e1916]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-5 hidden flex-col items-center gap-4 text-[#1e1916]/40 xl:flex"
      >
        <span className="section-rail text-[10px] font-semibold tracking-[0.3em] uppercase">
          SECTION 05
        </span>
        <span className="h-10 w-px bg-[#1e1916]/25" />
        <span className="font-serif text-sm font-semibold">05</span>
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 sm:px-10 lg:grid-cols-12 lg:px-14">
        <div className="reveal-item lg:col-span-5">
          <p className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#4a1410]">
            RESERVATIONS
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            Your table is waiting.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#5f5148]">
            Book an intimate candlelit dinner, a seat beside the pasta bench, or
            our private cellar table for celebrations.
          </p>

          <div className="mt-10 flex flex-col gap-5 border-t border-[#1e1916]/15 pt-8">
            <div className="flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#4a1410]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">ROSSO Italian Restaurant</p>
                <p className="text-sm text-[#5f5148]">18 Via Roma Terrace (sample address)</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#4a1410]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Dinner &amp; Weekend Lunch</p>
                <p className="text-sm text-[#5f5148]">Tue – Sun, 12:30 PM – 11:00 PM</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#4a1410]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Host Desk</p>
                <p className="text-sm text-[#5f5148]">+91 98765 43210</p>
              </div>
            </div>
          </div>
        </div>

        <div className="reveal-item rounded-2xl border border-[#1e1916]/15 bg-[#faf7f1] p-7 shadow-[0_24px_60px_rgba(30,25,22,0.06)] sm:p-9 lg:col-span-7">
          <form
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            noValidate
            aria-labelledby="reserve-heading"
            className="flex flex-col gap-6"
          >
            <div className="flex items-center gap-2.5">
              <CalendarDays className="h-5 w-5 text-[#4a1410]" aria-hidden="true" />
              <h3 id="reserve-heading" className="font-serif text-2xl font-semibold">
                Reserve a Table
              </h3>
            </div>

            <div role="status" aria-live="polite" className="empty:hidden">
              {confirmation && (
                <div className="flex items-start gap-3 rounded-xl border border-[#1f6231]/30 bg-[#e3f3e6] p-4 text-sm text-[#184c25]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <p>
                    <strong>Reservation requested!</strong> Reference:{" "}
                    <span className="font-semibold">{confirmation}</span>. Connect
                    this form to your booking API or email service before launch.
                  </p>
                </div>
              )}
            </div>

            <fieldset className="flex flex-col gap-2.5">
              <legend className="text-sm font-semibold text-[#1e1916]">
                Preferred seating <span aria-hidden="true" className="text-[#4a1410]">*</span>
              </legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {SEATING_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#d8cebd] bg-[#f3efe6] p-3.5 transition-colors has-[:checked]:border-[#4a1410] has-[:checked]:bg-[#4a1410]/6"
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      {...register("seating")}
                      className="mt-1 h-4 w-4 accent-[#4a1410]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#1e1916]">
                        {opt.label}
                      </span>
                      <span className="block text-xs text-[#5f5148]">{opt.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="full-name">
                  Full Name <span aria-hidden="true" className="text-[#4a1410]">*</span>
                </Label>
                <Input
                  id="full-name"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  aria-invalid={errors.fullName ? "true" : "false"}
                  aria-describedby={errors.fullName ? "full-name-error" : undefined}
                  {...register("fullName")}
                />
                {errors.fullName && (
                  <p id="full-name-error" className="text-xs font-medium text-[#b91c1c]">
                    Error: {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">
                  Phone Number <span aria-hidden="true" className="text-[#4a1410]">*</span>
                </Label>
                <span id="phone-hint" className="text-xs text-[#5f5148]">
                  Example: +91 98765 43210
                </span>
                <Input
                  id="phone"
                  type="text"
                  inputMode="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  required
                  aria-invalid={errors.phone ? "true" : "false"}
                  aria-describedby={errors.phone ? "phone-hint phone-error" : "phone-hint"}
                  {...register("phone")}
                />
                {errors.phone && (
                  <p id="phone-error" className="text-xs font-medium text-[#b91c1c]">
                    Error: {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email (optional)</Label>
                <span id="email-hint" className="text-xs text-[#5f5148]">
                  Format: you@example.com
                </span>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "email-hint email-error" : "email-hint"}
                  {...register("email")}
                />
                {errors.email && (
                  <p id="email-error" className="text-xs font-medium text-[#b91c1c]">
                    Error: {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="preferred-date">
                  Preferred Date <span aria-hidden="true" className="text-[#4a1410]">*</span>
                </Label>
                <span id="date-hint" className="text-xs text-[#5f5148]">
                  Choose your dining date
                </span>
                <Input
                  id="preferred-date"
                  type="date"
                  required
                  aria-invalid={errors.preferredDate ? "true" : "false"}
                  aria-describedby={errors.preferredDate ? "date-hint date-error" : "date-hint"}
                  {...register("preferredDate")}
                />
                {errors.preferredDate && (
                  <p id="date-error" className="text-xs font-medium text-[#b91c1c]">
                    Error: {errors.preferredDate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="notes">Guest Count &amp; Dietary Notes</Label>
              <Textarea
                id="notes"
                enterKeyHint="done"
                placeholder="e.g., 2 guests at 8:00 PM, celebrating an anniversary..."
                {...register("notes")}
              />
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Confirming request..." : "Request Reservation"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}

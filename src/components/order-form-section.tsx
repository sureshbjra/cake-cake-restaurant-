"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarDays, CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBakeryStore } from "@/store/use-bakery-store";

const bookingSchema = z.object({
  requestType: z.enum(["custom-cake", "table-booking", "event-catering"]),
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
    .min(1, "Please choose your preferred date."),
  details: z
    .string()
    .trim()
    .min(10, "Share a few details such as cake flavour, weight, or guest count."),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

const REQUEST_OPTIONS = [
  {
    value: "custom-cake" as const,
    label: "Custom Cake Order",
    helper: "Birthdays, weddings & designer tiers",
  },
  {
    value: "table-booking" as const,
    label: "Table Reservation",
    helper: "Brunch, high tea & dinner seating",
  },
  {
    value: "event-catering" as const,
    label: "Event Dessert Bar",
    helper: "Corporate & private celebrations",
  },
];

export function OrderFormSection() {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const selectedCakeForForm = useBakeryStore((s) => s.selectedCakeForForm);
  const clearCart = useBakeryStore((s) => s.clearCart);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      requestType: "custom-cake",
      fullName: "",
      phone: "",
      email: "",
      preferredDate: "",
      details: "",
    },
  });

  useEffect(() => {
    if (selectedCakeForForm) {
      setValue("requestType", "custom-cake");
      setValue(
        "details",
        `Order Box Items: ${selectedCakeForForm}. Please confirm availability and pickup/delivery time.`
      );
    }
  }, [selectedCakeForForm, setValue]);

  const onSubmit = async (data: BookingFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const code = `CC-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(`${code} (${data.fullName})`);
    clearCart();
    reset({
      requestType: "custom-cake",
      fullName: "",
      phone: "",
      email: "",
      preferredDate: "",
      details: "",
    });
  };

  const onInvalid = (formErrors: typeof errors) => {
    const order: (keyof BookingFormValues)[] = [
      "fullName",
      "phone",
      "email",
      "preferredDate",
      "details",
    ];
    const first = order.find((key) => Boolean(formErrors[key]));
    if (first) setFocus(first);
  };

  return (
    <section
      id="reserve"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="reveal-item lg:col-span-2">
          <Badge variant="default" className="mb-4">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Custom Orders &amp; Reservations
          </Badge>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Plan your next sweet celebration
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Reserve a cozy dining table or send your custom cake brief. Our
            pastry chef reviews every request personally and confirms within 2
            hours.
          </p>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-secondary/50 p-6">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Visit Cake &amp; Cake Restaurant
                </p>
                <p className="text-sm text-muted-foreground">
                  42 Blossom Avenue, Heritage Square (update address in{" "}
                  <code className="rounded bg-card px-1 py-0.5 text-xs">
                    order-form-section.tsx
                  </code>
                  )
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Opening Hours
                </p>
                <p className="text-sm text-muted-foreground">
                  Daily, 9:00 AM – 10:30 PM
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Direct Pastry Desk
                </p>
                <p className="text-sm text-muted-foreground">+91 98765 43210</p>
              </div>
            </div>
          </div>
        </div>

        <Card className="reveal-item lg:col-span-3">
          <CardContent className="p-6 sm:p-8">
            <form
              onSubmit={handleSubmit(onSubmit, onInvalid)}
              noValidate
              aria-labelledby="booking-form-heading"
              className="flex flex-col gap-6"
            >
              <h3
                id="booking-form-heading"
                className="font-serif text-2xl font-semibold text-foreground"
              >
                Send Request
              </h3>

              <div role="status" aria-live="polite" className="empty:hidden">
                {submittedRef && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#1f6231]/30 bg-[#e3f3e6] p-4 text-sm text-[#184c25]">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <p>
                      <strong>Request received!</strong> Reference:{" "}
                      <span className="font-semibold">{submittedRef}</span>.
                      Connect this form to a Next.js Server Action or email API
                      before launch.
                    </p>
                  </div>
                )}
              </div>

              <fieldset className="flex flex-col gap-2.5">
                <legend className="text-sm font-semibold text-foreground">
                  What would you like to book?{" "}
                  <span aria-hidden="true" className="text-primary">
                    *
                  </span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {REQUEST_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-background p-3.5 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                    >
                      <input
                        type="radio"
                        value={opt.value}
                        {...register("requestType")}
                        className="mt-1 h-4 w-4 accent-[#b83354]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-foreground">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {opt.helper}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="full-name">
                    Full Name{" "}
                    <span aria-hidden="true" className="text-primary">
                      *
                    </span>
                  </Label>
                  <Input
                    id="full-name"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    aria-invalid={errors.fullName ? "true" : "false"}
                    aria-describedby={
                      errors.fullName ? "full-name-error" : undefined
                    }
                    {...register("fullName")}
                  />
                  {errors.fullName && (
                    <p
                      id="full-name-error"
                      className="text-xs font-medium text-[#b91c1c]"
                    >
                      Error: {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="phone">
                    Phone Number{" "}
                    <span aria-hidden="true" className="text-primary">
                      *
                    </span>
                  </Label>
                  <span id="phone-hint" className="text-xs text-muted-foreground">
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
                    aria-describedby={
                      errors.phone ? "phone-hint phone-error" : "phone-hint"
                    }
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p
                      id="phone-error"
                      className="text-xs font-medium text-[#b91c1c]"
                    >
                      Error: {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="email">Email (optional)</Label>
                  <span id="email-hint" className="text-xs text-muted-foreground">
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
                    aria-describedby={
                      errors.email ? "email-hint email-error" : "email-hint"
                    }
                    {...register("email")}
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      className="text-xs font-medium text-[#b91c1c]"
                    >
                      Error: {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="preferred-date">
                    Preferred Date{" "}
                    <span aria-hidden="true" className="text-primary">
                      *
                    </span>
                  </Label>
                  <span id="date-hint" className="text-xs text-muted-foreground">
                    Pickup, delivery, or dining date
                  </span>
                  <Input
                    id="preferred-date"
                    type="date"
                    required
                    aria-invalid={errors.preferredDate ? "true" : "false"}
                    aria-describedby={
                      errors.preferredDate
                        ? "date-hint preferred-date-error"
                        : "date-hint"
                    }
                    {...register("preferredDate")}
                  />
                  {errors.preferredDate && (
                    <p
                      id="preferred-date-error"
                      className="text-xs font-medium text-[#b91c1c]"
                    >
                      Error: {errors.preferredDate.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="details">
                  Cake or Table Details{" "}
                  <span aria-hidden="true" className="text-primary">
                    *
                  </span>
                </Label>
                <span
                  id="details-hint"
                  className="text-xs text-muted-foreground"
                >
                  Include weight, eggless preference, message on cake, or guest
                  count.
                </span>
                <Textarea
                  id="details"
                  required
                  enterKeyHint="done"
                  aria-invalid={errors.details ? "true" : "false"}
                  aria-describedby={
                    errors.details
                      ? "details-hint details-error"
                      : "details-hint"
                  }
                  {...register("details")}
                />
                {errors.details && (
                  <p
                    id="details-error"
                    className="text-xs font-medium text-[#b91c1c]"
                  >
                    Error: {errors.details.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Sending request..." : "Send Booking Request"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

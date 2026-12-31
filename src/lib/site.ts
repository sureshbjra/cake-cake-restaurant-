/** Facts about the restaurant shown across the site. Empty fields are hidden. */
export const SITE = {
  name: "Cake & Cake",
  tagline: "Sweet Moments, Made Special",
  motto: "Dine • Enjoy • Repeat",
  address: "Opposite Pius Hospital, Nithiravilai",
  town: "Nithiravilai",
  phone: "72005 45098",
  phoneHref: "tel:+917200545098",
  whatsapp: "917200545098",
  hours: "",
  mapUrl: "",
  instagramUrl: "",
  facebookUrl: "",
};

export function whatsappLink(text: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const SITE_DEFAULTS = {
  brand_name: "Funmoto ADVentures",
  contact_email: "info@funmoto-adventures.com",
  contact_phone: "+385 91 545 3696",
  contact_whatsapp: "+385 91 545 3696",
  address: "Dubrovačka 26",
  city: "Split",
  country: "Croatia",
  instagram_url: "https://www.instagram.com/funmoto_adventures/",
  facebook_url: "https://www.facebook.com/FunmotoADVentures/",
  youtube_url: "https://www.youtube.com/channel/UC2OfkZTTtY5T-hwLQGuwXbw",
};
export function whatsappUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}
export function phoneUrl(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
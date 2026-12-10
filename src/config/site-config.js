export const siteConfig = {
  brand: {
    name: "Ahlgrens Husbilar",
    slogan: "Husbilar & Fritidsbilar i Borås",
    logo: "/favicon.ico",
  },
  contact: {
    phone: "+46 33 1030 11",
    email: "contact@ahlgrens.eu",
    address: "Gånghestersvägen 129, 507 62 Borås",
    mainEmailEnc: "Y29udGFjdEBhaGxncmVucy5ldQ==",
    workshop: [
      { label: "Micke", enc: "bWlja2VAYWhsZ3JlbnMuZXU=" },
      { label: "Robin", enc: "cm9iaW5AYWhsZ3JlbnMuZXU=" }
    ],
    
  },
  forms: {
    valuation: { cf7Id: 413 },
    allverkstad: { cf7Id: '456' },
    carService:  { cf7Id: '456' },
    viewing:     { cf7Id: 432 },
  },
  
  links: {
    blocketShop: "https://www.blocket.se/butik/ahlgrens-husbilar",
    instagram: "https://www.instagram.com/ahlgrenshusbilar/",
    facebook: "https://www.facebook.com/p/Ahlgrens-husbilar-61577980988245/",
  },
  theme: {
    sage: "#A8B5A0",
    cream: "#F5F1E8",
    charcoal: "#2C2C2C",
    slate: "#4A5759",
    yellow: "#FFD700",
  },
  OPENING_HOURS: 'Mån – Fre: 09:00 – 17:00',
};
// Helper function to safely trigger email client on user click
function handleEmailClick(encodedEmail) {
  window.location.href = `mailto:${atob(encodedEmail)}`;
}
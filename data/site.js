/* =====================================================================
   HERITAGE ANTIQUE JEWELS — SITE SETTINGS
   Fill in the blanks below. Anything left empty ("") is simply hidden.
   Save the file, zip the site folder, upload to Cloudflare.
   ===================================================================== */
window.SITE = {
  email:     "enquiries@heritageantiquejewels.com",
  whatsapp:  "",   // international format, digits only, e.g. "85291234567"
  instagram: "",   // full link, e.g. "https://www.instagram.com/heritageantiquejewels"
  firstdibs: "",   // full link to your 1stDibs storefront
  cities:    "Private viewings by appointment in New York, London, Geneva and Hong Kong",   // shown in the footer of every page
  formKey:   "",   // Web3Forms access key used by any form below that has no key of its own.
                  // Empty everywhere = the forms open a ready-written email to the address above instead.
  formKeys: {       // one Web3Forms key per form, so each arrives as its own form in Web3Forms
    contact: "61d3d79f-c03f-449e-af6e-c8c18d9a51f2",    // Write to Us (a piece in the collection / something else)
    selling: "7ae51e1d-1620-4c6c-aad8-03068134081f",    // Sell to Us
    wish:    "38951c97-426d-4459-ba0d-fcb2dd213c1c",    // Keep watch for me
    join:    "d1f523c3-1016-4b10-a319-10fa61be2fff"     // Private Previews (footer of the home page)
  },
  formFiles: false // true once your Web3Forms plan accepts file attachments: "Sell to us" photos then
                  // arrive with the message. false = visitors with photos are asked to attach them by email.
};

/* Eras used for "Browse by era". The first value is the code you type
   in pieces.js (era: "art-deco"); leave these as they are. */
window.ERAS = [
  { id: "early",        name: "17th & 18th Century", dates: "Before 1800" },
  { id: "c19",          name: "19th Century",        dates: "1800 – 1899" },
  { id: "belle-epoque", name: "Belle Époque",        dates: "c. 1900 – 1915" },
  { id: "art-deco",     name: "Art Deco",            dates: "1920 – 1935" },
  { id: "mid-century",  name: "Mid-Century",         dates: "1940s – 1950s" },
  { id: "signed",       name: "Signed & Vintage",    dates: "Named houses & later pieces" }
];

window.CATEGORIES = [
  { id: "rings",     name: "Rings" },
  { id: "earrings",  name: "Earrings" },
  { id: "necklaces", name: "Necklaces & Pendants" },
  { id: "bracelets", name: "Bracelets" },
  { id: "brooches",  name: "Brooches" }
];

/* ------------------------------------------------------------------
   PAGE SETTINGS
   Change the details here and the page picks them up.
   Keep the quotation marks and commas where they are.
   ------------------------------------------------------------------ */
window.SITE = {

  /* true  = shows the "fictional business" notices
     false = use when this becomes a real client's page */
  demo: true,
  agency: "Rivalto Media",

  /* Business details */
  name: "Penrow Furnace Co.",
  region: "metro Denver",
  phone: "(555) 555-5555",

  /* Office hours, used for the "open now" message.
     24-hour time. Use null for a day you are closed. */
  timezone: "America/Denver",
  hours: {
    Monday:    ["07:00", "19:00"],
    Tuesday:   ["07:00", "19:00"],
    Wednesday: ["07:00", "19:00"],
    Thursday:  ["07:00", "19:00"],
    Friday:    ["07:00", "19:00"],
    Saturday:  ["08:00", "16:00"],
    Sunday:    null
  },

  /* Colors, taken from a three-part quote pad.
     "pen" is used for buttons and links, so keep it dark enough for white text. */
  colors: {
    ink:    "#14332B",
    print:  "#1B6550",
    canary: "#FBEBA0",
    pink:   "#F9DFE0",
    pen:    "#2343B5"
  }
};

/*
 * Everything you edit to make the gallery yours.
 *
 * Adding a photo: put the file in the "photos" folder next to this file and
 * set `src` on that photo, e.g. { src: "photos/beach.jpg", alt: "Beach at sunrise" }.
 * A photo with no `src` shows a square that says TEMPLATE.
 *
 * For fast loading on phones (mobile data):
 *   - export page photos about 1600px on the long side (~200-300 KB each)
 *   - add the photo's width and height so the page saves its space:
 *       { src: "photos/beach.jpg", w: 1600, h: 1067, alt: "Beach at sunrise" }
 *   - optional: a bigger file used only in the full-screen viewer:
 *       { src: "photos/beach.jpg", full: "photos/beach-big.jpg", w: 1600, h: 1067, alt: "..." }
 */

var one = function (n) {
  return [{ alt: "Photo " + n }];
};
var set = function (n, count) {
  var out = [];
  for (var i = 0; i < count; i++) out.push({ alt: "Photo " + n + ", frame " + (i + 1) });
  return out;
};

window.SITE = {
  owner: "Your Name",
  headline: "Every photo starts with a flash.",
  email: "hello@example.com",
  // Lines that appear one at a time under the camera as the flash builds up.
  introSteps: ["Frame it.", "Hold still.", "Flash."],
  // Words in the moving band between the gallery and the pieces.
  marquee: ["Photographs", "Portraits", "Places", "Moments"],
  instagram: "https://www.instagram.com/",
  year: "2026",
  about: [
    "Write a few lines about yourself and this project: where you shoot, what you look for, and why these photos belong together.",
    "Add where people can find more of your work, or what you are shooting next.",
  ],
  aboutPhoto: { alt: "Portrait of the photographer" },

  // One photo shows on its own; two or more become a swipeable set with dots.
  gallery: [
    { title: "Photo title", detail: "Place, year", photos: one(1) },
    { title: "Photo title", detail: "Place, year", photos: set(2, 3) },
    { title: "Photo title", detail: "Place, year", photos: one(3) },
    { title: "Photo title", detail: "Place, year", photos: one(4) },
    { title: "Photo title", detail: "Place, year", photos: one(5) },
    { title: "Photo title", detail: "Place, year", photos: set(6, 4) },
    { title: "Photo title", detail: "Place, year", photos: one(7) },
    { title: "Photo title", detail: "Place, year", photos: one(8) },
    { title: "Photo title", detail: "Place, year", photos: one(9) },
    { title: "Photo title", detail: "Place, year", photos: set(10, 3) },
    { title: "Photo title", detail: "Place, year", photos: one(11) },
    { title: "Photo title", detail: "Place, year", photos: one(12) },
  ],

  // Scattered cut-outs: position (x, y), width (w) and tilt (r).
  pieces: [
    { label: "Cut-out 1", x: "4%", y: "6%", w: "26%", r: "-7deg", photo: { alt: "Cut-out 1" } },
    { label: "Cut-out 2", x: "36%", y: "0%", w: "22%", r: "5deg", photo: { alt: "Cut-out 2" } },
    { label: "Cut-out 3", x: "66%", y: "10%", w: "28%", r: "-3deg", photo: { alt: "Cut-out 3" } },
    { label: "Cut-out 4", x: "14%", y: "50%", w: "24%", r: "9deg", photo: { alt: "Cut-out 4" } },
    { label: "Cut-out 5", x: "44%", y: "42%", w: "20%", r: "-11deg", photo: { alt: "Cut-out 5" } },
    { label: "Cut-out 6", x: "70%", y: "56%", w: "23%", r: "6deg", photo: { alt: "Cut-out 6" } },
  ],

  series: [
    { title: "Series title", detail: "3 photos, place, year", photos: set(101, 3) },
    { title: "Series title", detail: "4 photos, place, year", photos: set(102, 4) },
    { title: "Series title", detail: "3 photos, place, year", photos: set(103, 3) },
  ],
};

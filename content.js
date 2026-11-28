/*
 * Everything you edit to make the gallery yours.
 *
 * Each photo has three sizes (made from your originals):
 *   src    photos/1200/...  light copy for phones and the page column
 *   src2x  photos/2400/...  sharp copy for large and high-resolution screens
 *   full   photos/full/...  your original file, shown in the full-screen viewer
 * sw / lw / fw are those files' widths in pixels; w / h reserve the photo's shape.
 * A photo with no `src` shows a square that says TEMPLATE.
 */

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
  // No portrait yet: this square says TEMPLATE until you add one.
  aboutPhoto: { alt: "Portrait of the photographer" },

  // One photo shows on its own; two or more become a swipeable set with dots.
  gallery: [
    {
      title: "Clock tower",
      detail: "April 2026",
      photos: [
        { src: "photos/1200/photo-17.jpg", src2x: "photos/2400/photo-17.jpg", full: "photos/full/photo-17.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Clock tower in black and white against a pale sky" }
      ],
    },
    {
      title: "Stained glass",
      detail: "April 2026",
      photos: [
        { src: "photos/1200/photo-03.jpg", src2x: "photos/2400/photo-03.jpg", full: "photos/full/photo-03.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Church interior with a tall stained glass window" }
      ],
    },
    {
      title: "Golden eagle",
      detail: "April 2026",
      photos: [
        { src: "photos/1200/photo-16.jpg", src2x: "photos/2400/photo-16.jpg", full: "photos/full/photo-16.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Gilded eagle on top of a white building" }
      ],
    },
    {
      title: "Clock and flag",
      detail: "April 2026",
      photos: [
        { src: "photos/1200/photo-04.jpg", src2x: "photos/2400/photo-04.jpg", full: "photos/full/photo-04.jpg", sw: 800, lw: 1601, fw: 2733, w: 1601, h: 2400, alt: "Ornate clock tower under a blue sky" },
        { src: "photos/1200/photo-22.jpg", src2x: "photos/2400/photo-22.jpg", full: "photos/full/photo-22.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Blue and white flag outside a stone building" }
      ],
    },
    {
      title: "Gull",
      detail: "April 2026",
      photos: [
        { src: "photos/1200/photo-21.jpg", src2x: "photos/2400/photo-21.jpg", full: "photos/full/photo-21.jpg", sw: 1200, lw: 2400, fw: 3504, w: 2400, h: 1600, alt: "Gull flying through clouds" }
      ],
    },
    {
      title: "Evening light",
      detail: "April 2026",
      photos: [
        { src: "photos/1200/photo-18.jpg", src2x: "photos/2400/photo-18.jpg", full: "photos/full/photo-18.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Evening sunlight across a hotel room" }
      ],
    },
    {
      title: "Fox and Hounds",
      detail: "March 2026",
      photos: [
        { src: "photos/1200/photo-02.jpg", src2x: "photos/2400/photo-02.jpg", full: "photos/full/photo-02.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Painted inn sign on a white gable" }
      ],
    },
    {
      title: "Night lights",
      detail: "March 2026",
      photos: [
        { src: "photos/1200/photo-01.jpg", src2x: "photos/2400/photo-01.jpg", full: "photos/full/photo-01.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, alt: "Restaurant awning glowing at night" }
      ],
    },
    {
      title: "Black cab",
      detail: "October 2026",
      photos: [
        { src: "photos/1200/photo-26.jpg", src2x: "photos/2400/photo-26.jpg", full: "photos/full/photo-26.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Black taxi on a sunny city street" }
      ],
    },
  ],

  // Scattered pieces: position (x, y), width (w) and tilt (r).
  pieces: [
    { label: "Underground", x: "4%", y: "6%", w: "26%", r: "-7deg", photo: { src: "photos/1200/photo-14.jpg", src2x: "photos/2400/photo-14.jpg", full: "photos/full/photo-14.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Inside an underground train, black and white" } },
    { label: "Park", x: "36%", y: "0%", w: "22%", r: "5deg", photo: { src: "photos/1200/photo-08.jpg", src2x: "photos/2400/photo-08.jpg", full: "photos/full/photo-08.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Benches in a shaded park, black and white" } },
    { label: "Reeds", x: "66%", y: "10%", w: "28%", r: "-3deg", photo: { src: "photos/1200/photo-19.jpg", src2x: "photos/2400/photo-19.jpg", full: "photos/full/photo-19.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Reeds along a riverbank" } },
    { label: "Stone", x: "14%", y: "50%", w: "24%", r: "9deg", photo: { src: "photos/1200/photo-05.jpg", src2x: "photos/2400/photo-05.jpg", full: "photos/full/photo-05.jpg", sw: 1200, lw: 2400, fw: 3831, w: 2400, h: 1595, alt: "Carved stone tablet on an old wall" } },
    { label: "Red sky", x: "44%", y: "42%", w: "20%", r: "-11deg", photo: { src: "photos/1200/photo-11.jpg", src2x: "photos/2400/photo-11.jpg", full: "photos/full/photo-11.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Red cloud and a small moon at dusk" } },
    { label: "Sunburst", x: "70%", y: "56%", w: "23%", r: "6deg", photo: { src: "photos/1200/photo-15.jpg", src2x: "photos/2400/photo-15.jpg", full: "photos/full/photo-15.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Sun bursting through branches" } },
  ],

  series: [
    {
      title: "Black and white",
      detail: "4 photos, July and August 2026",
      photos: [
        { src: "photos/1200/photo-12.jpg", src2x: "photos/2400/photo-12.jpg", full: "photos/full/photo-12.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Tall city buildings under clouds" },
        { src: "photos/1200/photo-13.jpg", src2x: "photos/2400/photo-13.jpg", full: "photos/full/photo-13.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Corner of a brick building with dormer windows" },
        { src: "photos/1200/photo-09.jpg", src2x: "photos/2400/photo-09.jpg", full: "photos/full/photo-09.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Church wall and trees in silhouette" },
        { src: "photos/1200/photo-10.jpg", src2x: "photos/2400/photo-10.jpg", full: "photos/full/photo-10.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, alt: "Numbered tower behind iron railings" }
      ],
    },
    {
      title: "Sunsets",
      detail: "3 photos, April and August 2026",
      photos: [
        { src: "photos/1200/photo-06.jpg", src2x: "photos/2400/photo-06.jpg", full: "photos/full/photo-06.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Orange sun over dark hills" },
        { src: "photos/1200/photo-07.jpg", src2x: "photos/2400/photo-07.jpg", full: "photos/full/photo-07.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, alt: "Red sun setting behind hills" },
        { src: "photos/1200/photo-20.jpg", src2x: "photos/2400/photo-20.jpg", full: "photos/full/photo-20.jpg", sw: 801, lw: 1602, fw: 1643, w: 1602, h: 2400, alt: "Sun setting over a lake" }
      ],
    },
    {
      title: "May afternoon",
      detail: "3 photos, May 2026",
      photos: [
        { src: "photos/1200/photo-23.jpg", src2x: "photos/2400/photo-23.jpg", full: "photos/full/photo-23.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, alt: "Gothic town hall with colourful flags" },
        { src: "photos/1200/photo-24.jpg", src2x: "photos/2400/photo-24.jpg", full: "photos/full/photo-24.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, alt: "Accordion player in a bowler hat" },
        { src: "photos/1200/photo-25.jpg", src2x: "photos/2400/photo-25.jpg", full: "photos/full/photo-25.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, alt: "Round temple on a grassy hill" }
      ],
    },
  ],
};

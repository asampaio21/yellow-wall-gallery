/*
 * Everything you edit to make the gallery yours.
 *
 * Each photo has three sizes (made from your originals):
 *   src    photos/1200/...  light copy for phones and the page column
 *   src2x  photos/2400/...  sharp copy for large and high-resolution screens
 *   full   photos/full/...  your original file, shown in the full-screen viewer
 * sw / lw / fw are those files' widths in pixels; w / h reserve the photo's shape.
 * place / date show under the photo in the full-screen viewer.
 * A photo with no `src` shows a square that says TEMPLATE.
 */

window.SITE = {
  owner: "Antonio",
  headline: "Every photo starts with a click.",
  // The line under the headline.
  subline: "Photographs by Antonio, taken on a Leica D-Lux 7 in London, Edinburgh, Munich, Athens, Santorini and Rio.",
  email: "tomlsampaio@gmail.com",
  // Lines that appear one at a time under the camera as the flash builds up.
  introSteps: ["Frame it.", "Hold still.", "Click."],
  // Words in the moving band between the gallery and the moments.
  marquee: ["Photographs", "London", "Edinburgh", "Munich", "Santorini", "Rio"],
  instagram: "https://www.instagram.com/_asampaio___/",
  year: "2026",
  about: [
    "My name is Antonio. I was born and raised in Rio de Janeiro, Brazil.",
    "I like playing football and table tennis, but photography is one of my favourite hobbies. I take photos with a Leica D-Lux 7. I like to photograph buildings, city streets and the light at the end of the day. This gallery shows some of my best photos from London, Edinburgh, Munich, Athens, Santorini and Rio de Janeiro.",
  ],
  aboutPhoto: { src: "photos/1200/about.jpg", src2x: "photos/full/about.jpg", sw: 800, lw: 1717, w: 1717, h: 2576, alt: "Portrait of Antonio" },

  // In date order, oldest first. One photo shows on its own; two or more become a swipeable set with dots.
  gallery: [
    {
      title: "Night lights",
      detail: "Mayfair, London · 17 March 2026",
      photos: [
        { src: "photos/1200/photo-01.jpg", src2x: "photos/2400/photo-01.jpg", full: "photos/full/photo-01.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, place: "Mayfair, London", date: "17 March 2026", alt: "Restaurant awning glowing at night" }
      ],
    },
    {
      title: "Fox and Hounds",
      detail: "Surrey · 29 March 2026",
      photos: [
        { src: "photos/1200/photo-02.jpg", src2x: "photos/2400/photo-02.jpg", full: "photos/full/photo-02.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Surrey", date: "29 March 2026", alt: "Painted inn sign on a white gable" }
      ],
    },
    {
      title: "Clock tower",
      detail: "Big Ben, London · 5 April 2026",
      photos: [
        { src: "photos/1200/photo-17.jpg", src2x: "photos/2400/photo-17.jpg", full: "photos/full/photo-17.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Big Ben, London", date: "5 April 2026", alt: "Clock tower in black and white against a pale sky" }
      ],
    },
    {
      title: "Stained glass",
      detail: "Mount Street Gardens church, London · 5 April 2026",
      photos: [
        { src: "photos/1200/photo-03.jpg", src2x: "photos/2400/photo-03.jpg", full: "photos/full/photo-03.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Mount Street Gardens church, London", date: "5 April 2026", alt: "Church interior with a tall stained glass window" }
      ],
    },
    {
      title: "Golden eagle",
      detail: "Grosvenor Square, London · 5 April 2026",
      photos: [
        { src: "photos/1200/photo-16.jpg", src2x: "photos/2400/photo-16.jpg", full: "photos/full/photo-16.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Grosvenor Square, London", date: "5 April 2026", alt: "Gilded eagle on top of a white building" }
      ],
    },
    {
      title: "Evening light",
      detail: "Scotland · 6 April 2026",
      photos: [
        { src: "photos/1200/photo-18.jpg", src2x: "photos/2400/photo-18.jpg", full: "photos/full/photo-18.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Scotland", date: "6 April 2026", alt: "Evening sunlight across a hotel room" }
      ],
    },
    {
      title: "The Balmoral clock tower",
      detail: "Edinburgh, Scotland · 10 April 2026",
      photos: [
        { src: "photos/1200/photo-04.jpg", src2x: "photos/2400/photo-04.jpg", full: "photos/full/photo-04.jpg", sw: 800, lw: 1601, fw: 2733, w: 1601, h: 2400, place: "The Balmoral, Edinburgh", date: "10 April 2026", alt: "The Balmoral Hotel clock tower under a blue sky" },
        { src: "photos/1200/photo-22.jpg", src2x: "photos/2400/photo-22.jpg", full: "photos/full/photo-22.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Edinburgh, Scotland", date: "10 April 2026", alt: "Blue and white flag outside a stone building" }
      ],
    },
    {
      title: "Gull",
      detail: "Edinburgh, Scotland · 10 April 2026",
      photos: [
        { src: "photos/1200/photo-21.jpg", src2x: "photos/2400/photo-21.jpg", full: "photos/full/photo-21.jpg", sw: 1200, lw: 2400, fw: 3504, w: 2400, h: 1600, place: "Edinburgh, Scotland", date: "10 April 2026", alt: "Gull flying through clouds" }
      ],
    },
    {
      title: "Black cab",
      detail: "Davies Street, London · 4 October 2026",
      photos: [
        { src: "photos/1200/photo-26.jpg", src2x: "photos/2400/photo-26.jpg", full: "photos/full/photo-26.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Davies Street, London", date: "4 October 2026", alt: "Black taxi on a sunny city street" }
      ],
    },
  ],

  // Moments: small loose prints in a grid. r is a slight tilt (keep it within ±4deg).
  // x / y / w are no longer used by the layout.
  pieces: [
    { label: "Underground", x: "4%", y: "6%", w: "26%", r: "-2deg", photo: { src: "photos/1200/photo-14.jpg", src2x: "photos/2400/photo-14.jpg", full: "photos/full/photo-14.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Jubilee line, London", date: "3 April 2026", alt: "Inside an underground train, black and white" } },
    { label: "Park", x: "36%", y: "0%", w: "22%", r: "2.5deg", photo: { src: "photos/1200/photo-08.jpg", src2x: "photos/2400/photo-08.jpg", full: "photos/full/photo-08.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Mount Street Gardens, London", date: "21 August 2026", alt: "Benches in a shaded park, black and white" } },
    { label: "Reeds", x: "66%", y: "10%", w: "28%", r: "-3deg", photo: { src: "photos/1200/photo-19.jpg", src2x: "photos/2400/photo-19.jpg", full: "photos/full/photo-19.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Scotland", date: "6 April 2026", alt: "Reeds along a riverbank" } },
    { label: "Stone", x: "14%", y: "50%", w: "24%", r: "3.5deg", photo: { src: "photos/1200/photo-05.jpg", src2x: "photos/2400/photo-05.jpg", full: "photos/full/photo-05.jpg", sw: 1200, lw: 2400, fw: 3831, w: 2400, h: 1595, place: "Athens, Greece", date: "13 August 2026", alt: "Carved stone tablet on an old wall" } },
    { label: "Red sky", x: "44%", y: "42%", w: "20%", r: "-4deg", photo: { src: "photos/1200/photo-11.jpg", src2x: "photos/2400/photo-11.jpg", full: "photos/full/photo-11.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Leblon Beach, Rio de Janeiro", date: "23 July 2026", alt: "Red cloud and a small moon at dusk" } },
    { label: "Sunburst", x: "70%", y: "56%", w: "23%", r: "2deg", photo: { src: "photos/1200/photo-15.jpg", src2x: "photos/2400/photo-15.jpg", full: "photos/full/photo-15.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Grosvenor Square, London", date: "5 April 2026", alt: "Sun bursting through branches" } },
  ],

  series: [
    {
      title: "Black and white",
      detail: "4 photos · London and Rio de Janeiro · July and August 2026",
      photos: [
        { src: "photos/1200/photo-12.jpg", src2x: "photos/2400/photo-12.jpg", full: "photos/full/photo-12.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Mount Street, London", date: "21 August 2026", alt: "Tall city buildings under clouds" },
        { src: "photos/1200/photo-13.jpg", src2x: "photos/2400/photo-13.jpg", full: "photos/full/photo-13.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Mount Street, London", date: "21 August 2026", alt: "Corner of a brick building with dormer windows" },
        { src: "photos/1200/photo-09.jpg", src2x: "photos/2400/photo-09.jpg", full: "photos/full/photo-09.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Mount Street Gardens, London", date: "21 August 2026", alt: "Church wall and trees in silhouette" },
        { src: "photos/1200/photo-10.jpg", src2x: "photos/2400/photo-10.jpg", full: "photos/full/photo-10.jpg", sw: 800, lw: 1601, fw: 3288, w: 1601, h: 2400, place: "Leblon Beach, Rio de Janeiro", date: "23 July 2026", alt: "Numbered tower behind iron railings" }
      ],
    },
    {
      title: "Sunsets",
      detail: "3 photos · Santorini and Scotland · April and August 2026",
      photos: [
        { src: "photos/1200/photo-06.jpg", src2x: "photos/2400/photo-06.jpg", full: "photos/full/photo-06.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Santorini, Greece", date: "13 August 2026", alt: "Orange sun over dark hills" },
        { src: "photos/1200/photo-07.jpg", src2x: "photos/2400/photo-07.jpg", full: "photos/full/photo-07.jpg", sw: 1200, lw: 2400, fw: 4928, w: 2400, h: 1601, place: "Santorini, Greece", date: "13 August 2026", alt: "Red sun setting behind hills" },
        { src: "photos/1200/photo-20.jpg", src2x: "photos/2400/photo-20.jpg", full: "photos/full/photo-20.jpg", sw: 801, lw: 1602, fw: 1643, w: 1602, h: 2400, place: "Scotland", date: "9 April 2026", alt: "Sun setting over a lake" }
      ],
    },
    {
      title: "May afternoon",
      detail: "3 photos · Munich, Germany · 2 May 2026",
      photos: [
        { src: "photos/1200/photo-23.jpg", src2x: "photos/2400/photo-23.jpg", full: "photos/full/photo-23.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, place: "Munich, Germany", date: "2 May 2026", alt: "Gothic town hall with colourful flags" },
        { src: "photos/1200/photo-24.jpg", src2x: "photos/2400/photo-24.jpg", full: "photos/full/photo-24.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, place: "Munich, Germany", date: "2 May 2026", alt: "Accordion player in a bowler hat" },
        { src: "photos/1200/photo-25.jpg", src2x: "photos/2400/photo-25.jpg", full: "photos/full/photo-25.jpg", sw: 676, lw: 1353, fw: 2904, w: 1353, h: 2400, place: "English Garden, Munich", date: "2 May 2026", alt: "Round temple on a grassy hill" }
      ],
    },
  ],
};

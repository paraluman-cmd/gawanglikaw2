/*
 * Lucky Loops PH — shop settings and product data.
 * This is the only file you need to edit to change the catalog.
 *
 * HOW TO EDIT
 * 1. Update SHOP with your real details. Leave a link as "" to hide it.
 * 2. Each product is one crystal. Add the photo with `image`.
 *    Add `soldOut: true` to move a crystal to the "Restocking soon" group
 *    at the bottom of the catalog. Remove it when the stone is back.
 * 3. To use a real photo, put the file in images/ and set
 *    image: "images/your-photo.jpg". Leave image: "" to show a
 *    coloured tile instead.
 * 4. Wrist sizes and prices live in SIZES below, not on the products.
 */

const SHOP = {
  name: "Lucky Loops PH",
  tagline: "macramé & natural crystals",
  maker: "One pair of hands, a spool of cord, a bowl of stones",
  madeIn: "Biñan, Laguna",
  leadTime: "1–2 days, knotted to order · 3–5 days for sold-out colour",
  payment: "GCash or Maya",
  shipping: "Nationwide via J&T",

  // Orders at or above this amount (in pesos) get free shipping.
  freeShippingFrom: 2000,

  // Put your logo in images/ and set the path here, e.g. "images/logo.png".
  // Leave "" to use the simple LL monogram.
  logo: "images/knot_emblem_96.png",
  logoFull: "images/logo_720.png",

  // Hero photo. Save a wide photo (1600 × 900 or larger) as images/hero.jpg,
  // then set the path here. It fades into the wine background on the right
  // side of the hero. Leave "" to show the logo plate instead.
  heroImage: "images/hero.jpg",
  heroImagePosition: "center",

  // Sprite sheet of real cord crops (6 × 3) used inside the colour
  // swatches. Leave "" to fall back to flat colour circles.
  swatchSprite: "",

  // Fill these in when ready. Empty strings hide the link.
  facebook: "https://www.facebook.com/luckyloopsph/",
  instagram: "https://www.instagram.com/luckyloopsph/",
  email: "",
};

/* Wrist sizes and what each one costs. The chosen size sets the price
   everywhere — on the cards, in the product dialog and in the basket. */
const SIZES = [
  { id: "13", label: "13 cm", price: 119 },
  { id: "14", label: "14 cm", price: 119 },
  { id: "15", label: "15 cm", price: 119 },
  { id: "16", label: "16 cm", price: 119 },
  { id: "17", label: "17 cm", price: 129 },
  { id: "18", label: "18 cm", price: 129 },
  { id: "19", label: "19 cm", price: 139 },
  { id: "20", label: "20 cm", price: 139 },
];

/* Shipping: J&T from Biñan.
   The base rate per destination comes from js/rates.js (your J&T list).
   Insurance is 5 pesos up to 599 pesos, then +1 peso for every 100 pesos
   (600 -> 6, 799 -> 7, 1000 -> 10). */
const SHIPPING = {
  baseFee: 70,
  insurance: 5,
  insuranceIncludedUpTo: 599,
  insuranceStep: 100,
};

/* The rope colours, sampled from the real spool photo.
   `hex` is only for the swatch dot on screen. */
const ROPE_COLORS = [
  { name: "Champagne", hex: "#fdfcf0" },
  { name: "Antique Gold", hex: "#c18010" },
  { name: "Marigold", hex: "#fdc002" },
  { name: "Coral Blush", hex: "#fca19f" },
  { name: "Crimson", hex: "#d00410" },
  { name: "Oxblood", hex: "#800410" },
  { name: "Sea Glass", hex: "#b0dfd2" },
  { name: "Deep Forest", hex: "#12402f" },
  { name: "Mint", hex: "#81e0cf" },
  { name: "Azure", hex: "#0190df" },
  { name: "Indigo", hex: "#1021b0" },
  { name: "Petal", hex: "#f1bfdf" },
  { name: "Mauve", hex: "#e2a1be" },
  { name: "Fuchsia", hex: "#fc2f90" },
  { name: "Lavender", hex: "#c09fe1" },
  { name: "Violet", hex: "#621ec0" },
  { name: "Black", hex: "#100f10" },
];

/* Placeholder tile colours per crystal, used until a real photo is added.
   Keyed by product id; each pair is the light and dark end of the gradient. */
const CRYSTAL_TONES = {
  amethyst: ["#9a76bd", "#4b2a6b"],
  "rose-quartz": ["#f0c8d2", "#b97a8a"],
  "madagascar-rose-quartz": ["#f6dce0", "#c99aa6"],
  "strawberry-quartz": ["#f2c9cf", "#c86b7a"],
  citrine: ["#f4c95d", "#b98419"],
  "golden-ruti": ["#e8ca6d", "#a07a2e"],
  "lapis-lazuli": ["#4a68bd", "#16265f"],
  obsidian: ["#4a4652", "#121116"],
  "black-moonstone": ["#5d5d6a", "#23232b"],
  moonstone: ["#e2edf5", "#8fa6bd"],
  "red-carnelian": ["#d05538", "#6e1c12"],
  "orange-carnelian": ["#ee9145", "#9a4a12"],
  "purple-agate": ["#ab7ec8", "#5b2d7a"],
  "green-aventurine": ["#93c27e", "#3f6e34"],
  selenite: ["#f4f0e4", "#c9c0a8"],
  "clear-quartz": ["#eaf0f4", "#a9b8c2"],
  "pink-selenite": ["#f3d7dc", "#c495a0"],
  "blue-selenite": ["#d6e4ef", "#8fa8c0"],
  labradorite: ["#94a8b2", "#3d4f5c"],
  "red-jasper": ["#b45f49", "#5f2418"],
  "yellow-fluorite": ["#f3db69", "#a88b1f"],
  "peach-cat-eyes": ["#f3bd90", "#b06f42"],
  "tigers-eye": ["#cd8f3f", "#6b3f10"],
  "blue-lace-agate": ["#c6dbeb", "#7a9bb5"],
  rhodonite: ["#dc8fa5", "#7d3a4a"],
  "carnelian-money-coin": ["#dd704a", "#7d2e14"],
  "obsidian-money-coin": ["#4e4b57", "#17161c"],
  "taiwan-green-jade": ["#a3c7a8", "#4d7a57"],
  aquamarine: ["#a9dbe4", "#3e7d93"],
  opalite: ["#f0f2ec", "#a6b0aa"],
  sodalite: ["#8299d8", "#1d2e68"],
  "black-tourmaline": ["#4a4652", "#121116"],
};

/* Traditional crystal associations shown under each catalogue photo.
   Keyed by product id. These are beliefs, not medical claims. */
const CRYSTAL_BENEFITS = {
  amethyst: {
    physical: "Promotes restful sleep and relaxation.",
    emotional: "Eases stress and anxiety.",
    spiritual: "Enhances intuition and spiritual awareness.",
  },
  "black-moonstone": {
    physical: "Associated with hormonal balance and feminine wellness.",
    emotional: "Encourages emotional stability and new beginnings.",
    spiritual: "Strengthens intuition and inner connection.",
  },
  "blue-lace-agate": {
    physical: "Traditionally associated with throat wellness.",
    emotional: "Calms the mind and eases nervousness.",
    spiritual: "Encourages peaceful communication.",
  },
  "blue-selenite": {
    physical: "Associated with relaxation and restful energy.",
    emotional: "Helps release emotional tension.",
    spiritual: "Promotes clarity and spiritual cleansing.",
  },
  "carnelian-money-coin": {
    physical: "Associated with vitality and physical energy.",
    emotional: "Boosts confidence, courage, and motivation.",
    spiritual: "Attracts abundance and encourages success.",
  },
  citrine: {
    physical: "Associated with energy and vitality.",
    emotional: "Encourages happiness and positivity.",
    spiritual: "Symbolizes prosperity, abundance, and manifestation.",
  },
  "golden-ruti": {
    physical: "Associated with energy and vitality.",
    emotional: "Promotes confidence and mental clarity.",
    spiritual: "Enhances manifestation and spiritual growth.",
  },
  "green-aventurine": {
    physical: "Traditionally associated with heart wellness.",
    emotional: "Encourages optimism and emotional healing.",
    spiritual: "Attracts luck, growth, and new opportunities.",
  },
  labradorite: {
    physical: "Associated with energy balance.",
    emotional: "Encourages strength during change.",
    spiritual: "Enhances intuition and spiritual protection.",
  },
  "lapis-lazuli": {
    physical: "Traditionally associated with throat and head wellness.",
    emotional: "Encourages self-confidence and self-expression.",
    spiritual: "Promotes wisdom and spiritual awareness.",
  },
  "madagascar-rose-quartz": {
    physical: "Associated with heart wellness.",
    emotional: "Encourages self-love and emotional healing.",
    spiritual: "Promotes love, compassion, and harmony.",
  },
  "obsidian-money-coin": {
    physical: "Associated with grounding and balance.",
    emotional: "Helps release negativity and emotional blockages.",
    spiritual: "Offers protection and grounding energy.",
  },
  "orange-carnelian": {
    physical: "Associated with vitality and motivation.",
    emotional: "Inspires creativity and confidence.",
    spiritual: "Encourages passion and personal power.",
  },
  "peach-cat-eyes": {
    physical: "Associated with vitality and balance.",
    emotional: "Encourages calmness and confidence.",
    spiritual: "Symbolizes protection and positive energy.",
  },
  "pink-selenite": {
    physical: "Associated with relaxation.",
    emotional: "Encourages emotional peace and self-love.",
    spiritual: "Promotes loving and calming energy.",
  },
  "purple-agate": {
    physical: "Associated with balance and relaxation.",
    emotional: "Encourages emotional stability.",
    spiritual: "Promotes inner peace and spiritual awareness.",
  },
  "red-carnelian": {
    physical: "Associated with strength and vitality.",
    emotional: "Builds courage and motivation.",
    spiritual: "Encourages passion and personal power.",
  },
  "red-jasper": {
    physical: "Associated with stamina and physical strength.",
    emotional: "Promotes courage and emotional stability.",
    spiritual: "Encourages grounding and protection.",
  },
  rhodonite: {
    physical: "Associated with heart wellness.",
    emotional: "Supports forgiveness and emotional healing.",
    spiritual: "Encourages compassion and unconditional love.",
  },
  "rose-quartz": {
    physical: "Associated with heart wellness.",
    emotional: "Promotes self-love and emotional healing.",
    spiritual: "Attracts love, compassion, and harmony.",
  },
  selenite: {
    physical: "Associated with relaxation and rest.",
    emotional: "Encourages mental clarity and calmness.",
    spiritual: "Symbolizes cleansing and spiritual purification.",
  },
  "strawberry-quartz": {
    physical: "Associated with heart wellness.",
    emotional: "Encourages joy, love, and positivity.",
    spiritual: "Attracts loving energy and emotional harmony.",
  },
  "taiwan-green-jade": {
    physical: "Traditionally associated with balance and wellness.",
    emotional: "Encourages peace, harmony, and confidence.",
    spiritual: "Symbolizes luck, prosperity, and protection.",
  },
  "yellow-fluorite": {
    physical: "Associated with mental energy and focus.",
    emotional: "Encourages positivity and confidence.",
    spiritual: "Promotes clarity and personal growth.",
  },
};

const PRODUCTS = [
  {
    id: "amethyst",
    name: "Amethyst",
    crystal: "Amethyst",
    hue: 270,
    image: "images/cards/card_amethyst.jpeg",
    blurb:
      "Deep purple, calm and classic. One of the easiest stones to wear every day, and still our most requested.",
    specs: {
      Crystal: "Amethyst",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "rose-quartz",
    name: "Rose Quartz",
    crystal: "Rose Quartz",
    hue: 345,
    image: "images/cards/card_rose_quartz.jpeg",
    blurb:
      "Soft, milky pink. The most gifted stone in the shop — usually ordered in pairs for friends.",
    specs: {
      Crystal: "Rose Quartz",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "madagascar-rose-quartz",
    name: "Madagascar Rose Quartz",
    crystal: "Madagascar Rose Quartz",
    hue: 335,
    image: "images/cards/card_madagascar_rose_quartz.jpeg",
    blurb:
      "Paler and more translucent than the usual rose quartz, with a softer pink that catches the light.",
    specs: {
      Crystal: "Madagascar Rose Quartz",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "strawberry-quartz",
    name: "Strawberry Quartz",
    crystal: "Strawberry Quartz",
    hue: 350,
    image: "images/cards/card_strawberry_quartz.jpeg",
    blurb:
      "Soft pink quartz with tiny red specks, like strawberry seeds. Sweet and delicate on the wrist.",
    specs: {
      Crystal: "Strawberry Quartz",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "citrine",
    name: "Citrine",
    crystal: "Citrine",
    hue: 45,
    image: "images/cards/card_citrine.jpeg",
    blurb:
      "Warm honey-yellow with a sunny glow. Lovely against gold or ivory cord.",
    specs: {
      Crystal: "Citrine",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "golden-ruti",
    name: "Golden Ruti",
    crystal: "Golden Rutilated Quartz",
    hue: 40,
    image: "images/cards/card_golden_ruti.jpeg",
    blurb:
      "Clear quartz threaded with fine golden needles. Every stone has its own pattern.",
    specs: {
      Crystal: "Golden Rutilated Quartz",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "lapis-lazuli",
    name: "Lapis Lazuli",
    crystal: "Lapis Lazuli",
    hue: 225,
    image: "images/cards/card_lapis_lazuli.jpeg",
    blurb:
      "Deep royal blue with tiny flecks of gold. A bold one on ivory or black cord.",
    specs: {
      Crystal: "Lapis Lazuli",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "obsidian",
    name: "Obsidian",
    soldOut: true,
    crystal: "Obsidian",
    hue: 250,
    image: "",
    blurb:
      "Glossy volcanic black, smooth and weighty. Minimal, and it goes with everything.",
    specs: {
      Crystal: "Obsidian",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "black-moonstone",
    name: "Black Moonstone",
    crystal: "Black Moonstone",
    hue: 240,
    image: "images/cards/card_black_moonstone.jpeg",
    blurb:
      "Dark grey with a silver flash when it turns. Subtle until the light hits it.",
    specs: {
      Crystal: "Black Moonstone",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "moonstone",
    name: "Moonstone",
    soldOut: true,
    crystal: "Moonstone",
    hue: 205,
    image: "",
    blurb:
      "Milky white with a blue flash. Our smallest batches — only a few stones arrive at a time.",
    specs: {
      Crystal: "Moonstone",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "red-carnelian",
    name: "Red Carnelian",
    crystal: "Red Carnelian",
    hue: 15,
    image: "images/cards/card_red_carnelian.jpeg",
    blurb:
      "Warm brick-red with a smooth polish. A grounding colour for everyday stacks.",
    specs: {
      Crystal: "Red Carnelian",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "orange-carnelian",
    name: "Orange Carnelian",
    crystal: "Orange Carnelian",
    hue: 25,
    image: "images/cards/card_orange_carnelian.jpeg",
    blurb:
      "Bright tangerine orange, a little more playful than the red. Pairs well with gold cord.",
    specs: {
      Crystal: "Orange Carnelian",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "purple-agate",
    name: "Purple Agate",
    crystal: "Purple Agate",
    hue: 285,
    image: "images/cards/card_purple_agate.jpeg",
    blurb:
      "Banded violet agate, with soft streaks running through the stone.",
    specs: {
      Crystal: "Purple Agate",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "green-aventurine",
    name: "Green Aventurine",
    crystal: "Green Aventurine",
    hue: 140,
    image: "images/cards/card_green_aventurine.jpeg",
    blurb:
      "Fresh green with a soft shimmer. The classic lucky stone, and a good everyday green.",
    specs: {
      Crystal: "Green Aventurine",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "selenite",
    name: "Selenite",
    crystal: "Selenite",
    hue: 45,
    image: "images/cards/card_selenite.jpeg",
    blurb:
      "Pearly white with a moon-like sheen. Quiet and clean, almost glowing in daylight.",
    specs: {
      Crystal: "Selenite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "clear-quartz",
    name: "Clear Quartz",
    soldOut: true,
    crystal: "Clear Quartz",
    hue: 210,
    image: "",
    blurb:
      "The plain one that goes with everything. Clear and bright without competing with your other pieces.",
    specs: {
      Crystal: "Clear Quartz",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "pink-selenite",
    name: "Pink Selenite",
    crystal: "Pink Selenite",
    hue: 330,
    image: "images/cards/card_pink_selenite.jpeg",
    blurb:
      "Pale pink with a satin sheen. Soft, feminine, and lovely with blush or mauve cord.",
    specs: {
      Crystal: "Pink Selenite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "blue-selenite",
    name: "Blue Selenite",
    crystal: "Blue Selenite",
    hue: 200,
    image: "images/cards/card_blue_selenite.jpeg",
    blurb:
      "A gentle blue with the same pearly sheen. Cool and calm without being loud.",
    specs: {
      Crystal: "Blue Selenite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "labradorite",
    name: "Labradorite",
    crystal: "Labradorite",
    hue: 190,
    image: "images/cards/card_labradorite.jpeg",
    blurb:
      "Grey stone with a blue-green flash that appears as it moves. No two look the same.",
    specs: {
      Crystal: "Labradorite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "red-jasper",
    name: "Red Jasper",
    crystal: "Red Jasper",
    hue: 5,
    image: "images/cards/card_red_jasper.jpeg",
    blurb:
      "Earthy brick red with a matte finish. Warm, grounded, and easy to match.",
    specs: {
      Crystal: "Red Jasper",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "yellow-fluorite",
    name: "Yellow Fluorite",
    crystal: "Yellow Fluorite",
    hue: 50,
    image: "images/cards/card_yellow_fluorite.jpeg",
    blurb:
      "Sunny yellow, slightly translucent. A cheerful colour that stands out on black cord.",
    specs: {
      Crystal: "Yellow Fluorite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "peach-cat-eyes",
    name: "Peach Cat Eyes",
    crystal: "Peach Cat's Eye",
    hue: 25,
    image: "images/cards/card_peach_cat_eyes.jpeg",
    blurb:
      "A peachy stone with a cat's-eye shimmer that slides across the surface.",
    specs: {
      Crystal: "Peach Cat's Eye",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "tigers-eye",
    name: "Tiger's Eye",
    crystal: "Tiger's Eye",
    hue: 33,
    image: "",
    soldOut: true,
    blurb:
      "Honey-brown bands that shift from gold to dark brown as it turns. A bold, warm stone.",
    specs: {
      Crystal: "Tiger's Eye",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "blue-lace-agate",
    name: "Blue Lace Agate",
    crystal: "Blue Lace Agate",
    hue: 205,
    image: "images/cards/card_blue_lace_agate.jpeg",
    blurb:
      "Pale blue with delicate white lace bands. One of the softest blues in the bowl.",
    specs: {
      Crystal: "Blue Lace Agate",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "rhodonite",
    name: "Rhodonite",
    crystal: "Rhodonite",
    hue: 340,
    image: "images/cards/card_rhodonite.jpeg",
    blurb:
      "Pink stone veined with black. Earthy and patterned, never flat.",
    specs: {
      Crystal: "Rhodonite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "carnelian-money-coin",
    name: "Carnelian Money Coin",
    crystal: "Carnelian",
    hue: 18,
    image: "images/cards/card_carnelian_money_coin.jpeg",
    blurb:
      "Carved into a small coin shape, a lucky charm for the wrist. Warm orange-red carnelian.",
    specs: {
      Crystal: "Carnelian, coin cut",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "obsidian-money-coin",
    name: "Obsidian Money Coin",
    crystal: "Obsidian",
    hue: 260,
    image: "images/cards/card_obsidian_money_coin.jpeg",
    blurb:
      "Black obsidian cut into a coin, glossy and understated. A quieter take on the lucky coin.",
    specs: {
      Crystal: "Obsidian, coin cut",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "taiwan-green-jade",
    name: "Taiwan Green Jade",
    crystal: "Taiwan Green Jade",
    hue: 145,
    image: "images/cards/card_taiwan_green_jade.jpeg",
    blurb:
      "Muted, creamy green jade. Traditional, warm, and a little different from the usual bright stones.",
    specs: {
      Crystal: "Taiwan Green Jade",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "aquamarine",
    name: "Aquamarine",
    soldOut: true,
    crystal: "Aquamarine",
    hue: 190,
    image: "",
    blurb:
      "Pale sea-blue, almost translucent. A calm stone that looks lovely on ivory or sea glass cord.",
    specs: {
      Crystal: "Aquamarine",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "opalite",
    name: "Opalite",
    soldOut: true,
    crystal: "Opalite",
    hue: 170,
    image: "",
    blurb:
      "Milky white with a soft glow that shifts as it moves. Simple and luminous.",
    specs: {
      Crystal: "Opalite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "sodalite",
    name: "Sodalite",
    soldOut: true,
    crystal: "Sodalite",
    hue: 230,
    image: "",
    blurb:
      "Deep blue with white veining. No two stones have the same pattern.",
    specs: {
      Crystal: "Sodalite",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
  {
    id: "black-tourmaline",
    name: "Black Tourmaline",
    soldOut: true,
    crystal: "Black Tourmaline",
    hue: 260,
    image: "",
    blurb:
      "Glossy black with a little shimmer. A grounding stone for everyday wear.",
    specs: {
      Crystal: "Black Tourmaline",
      Rope: "0.8 mm Chinese knotting cord",
      Closure: "Adjustable slider",
      Size: "13–20 cm",
    },
  },
];

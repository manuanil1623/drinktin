export type IngredientKind =
  | "hop"
  | "grapefruit"
  | "grain"
  | "lime"
  | "salt"
  | "bean"
  | "nib"
  | "oat"
  | "lemon"
  | "mango"
  | "kokum"
  | "berry";

export type MotifKind =
  | "flames"
  | "waves"
  | "stars"
  | "rays"
  | "halftone"
  | "rings";

export type BreathKind =
  | "fire"
  | "frost"
  | "steam"
  | "sparkle"
  | "juice"
  | "sour";

export interface BeerMark {
  phrase: string;
  noteTitle: string;
  note: string;
}

export interface TastingNote {
  title: string;
  text: string;
  splatColor: string;
}

export interface BeerIngredient {
  kind: IngredientKind;
  label: string;
  color?: string;
}

export interface BeerColors {
  can: string;
  canSecondary: string;
  labelInk: string;
  accent: string;
  deep: string;
  lid: string;
  liquid: string;
  foam: string;
  swipe: [string, string, string, string];
}

export interface Beer {
  id: string;
  num: string;
  name: string;
  canWord: string;
  style: string;
  release: string;
  abv: string;
  ibu: number;
  volume: string;
  price: number;
  serveTemp: number;
  blurb: string;
  pourNote: string;
  features: [string, string, string];
  description: string;
  marks: [BeerMark, BeerMark, BeerMark];
  tastingNotes: [TastingNote, TastingNote, TastingNote];
  colors: BeerColors;
  motif: MotifKind;
  breath: BreathKind;
  ingredients: [BeerIngredient, BeerIngredient, BeerIngredient];
  leadUnit: string;
}

export const BEERS: Beer[] = [
  {
    id: "ember",
    num: "01",
    name: "Ember",
    canWord: "EMBER",
    style: "West Coast IPA",
    release: "Batch 042 · Year-round",
    abv: "6.5%",
    ibu: 62,
    volume: "500 ml",
    price: 240,
    serveTemp: 5,
    blurb:
      "Our loudest can. Piney resin up front, a flash of grapefruit, and a bitterness that knows exactly when to leave.",
    pourNote: "ember pours bright gold",
    features: ["Citra & Mosaic", "Double dry-hopped", "Crisp bitter finish"],
    description:
      "Our loudest can. Piney resin up front, a flash of grapefruit, and a bitterness that knows exactly when to leave. Brewed for people who read the hop bill first.",
    marks: [
      {
        phrase: "loudest can.",
        noteTitle: "Loudest can",
        note: "62 IBU of Simcoe and Columbus in the kettle before dry-hop.",
      },
      {
        phrase: "flash of grapefruit,",
        noteTitle: "Flash of grapefruit",
        note: "Pithy citrus from a heavy whirlpool of Citra.",
      },
      {
        phrase: "hop bill",
        noteTitle: "Hop bill",
        note: "Citra, Mosaic, Simcoe & Columbus — 18g per litre.",
      },
    ],
    tastingNotes: [
      {
        title: "GRAPEFRUIT",
        text: "Pithy citrus from a heavy whirlpool of Citra.",
        splatColor: "#ffb84d",
      },
      {
        title: "TOASTED MALT",
        text: "A thin crust of caramel to hold it all up.",
        splatColor: "#16120e",
      },
      {
        title: "PINE RESIN",
        text: "Mosaic dry-hop, sticky and green.",
        splatColor: "#3e6b2c",
      },
    ],
    colors: {
      can: "#d23a22",
      canSecondary: "#f08c28",
      labelInk: "#fff6eb",
      accent: "#d23a22",
      deep: "#4a1209",
      lid: "#d7d9dc",
      liquid: "#d97b1e",
      foam: "#fff7e8",
      swipe: ["#d23a22", "#e85d35", "#c12914", "#f08c28"],
    },
    motif: "flames",
    breath: "fire",
    ingredients: [
      { kind: "hop", label: "Hop cone", color: "#78a642" },
      { kind: "grapefruit", label: "Grapefruit", color: "#ef6c57" },
      { kind: "grain", label: "Toasted malt", color: "#c9964a" },
    ],
    leadUnit: "HOPS / SEC",
  },
  {
    id: "tide",
    num: "02",
    name: "Tide",
    canWord: "TIDE",
    style: "Coastal Lager",
    release: "Batch 039 · Year-round",
    abv: "4.8%",
    ibu: 18,
    volume: "500 ml",
    price: 190,
    serveTemp: 3,
    blurb:
      "Cold-lagered for four weeks with crushed Gondhoraj lime peel and a pinch of sea salt. Built for humid afternoons.",
    pourNote: "tide pours pale straw",
    features: ["Gondhoraj lime", "Sea salt snap", "4-week cold lager"],
    description:
      "Cold-lagered for four weeks with crushed Gondhoraj lime peel and a pinch of sea salt. Crisp enough to cut through the heat, clean enough for a second.",
    marks: [
      {
        phrase: "four weeks",
        noteTitle: "Four weeks cold",
        note: "Rested at 1°C until every rough edge settles out.",
      },
      {
        phrase: "Gondhoraj lime",
        noteTitle: "Gondhoraj lime",
        note: "Freshly zested aromatic lime added at flame-out.",
      },
      {
        phrase: "sea salt.",
        noteTitle: "Pinch of sea salt",
        note: "Unrefined coastal salt that lifts the finish.",
      },
    ],
    tastingNotes: [
      {
        title: "CRUSHED LIME",
        text: "Bright zest and leaf oil right on the nose.",
        splatColor: "#78b833",
      },
      {
        title: "SEA SPRAY",
        text: "A clean mineral snap that makes you reach back.",
        splatColor: "#2457d6",
      },
      {
        title: "CRISP PILS",
        text: "Bready pilsner malt, dry and snappy.",
        splatColor: "#16120e",
      },
    ],
    colors: {
      can: "#2457d6",
      canSecondary: "#5ca4ff",
      labelInk: "#f7fbff",
      accent: "#2457d6",
      deep: "#0c1f54",
      lid: "#d7d9dc",
      liquid: "#f1cf62",
      foam: "#ffffff",
      swipe: ["#2457d6", "#4b7ef0", "#173ca3", "#6db2ff"],
    },
    motif: "waves",
    breath: "frost",
    ingredients: [
      { kind: "lime", label: "Lime", color: "#7cc242" },
      { kind: "salt", label: "Sea salt", color: "#e8f2ff" },
      { kind: "grain", label: "Pilsner malt", color: "#e4c26b" },
    ],
    leadUnit: "LIMES / SEC",
  },
  {
    id: "nightjar",
    num: "03",
    name: "Nightjar",
    canWord: "NIGHTJAR",
    style: "Coffee Oat Stout",
    release: "Batch 018 · Small batch",
    abv: "7.2%",
    ibu: 35,
    volume: "500 ml",
    price: 260,
    serveTemp: 9,
    blurb:
      "Velvet-thick flaked oats meet Chikmagalur single-estate cold brew and roasted cacao nibs. Midnight in a pint.",
    pourNote: "nightjar pours pitch black",
    features: ["Chikmagalur roast", "Cacao nibs", "Silky flaked oats"],
    description:
      "Velvet-thick flaked oats meet Chikmagalur single-estate cold brew and roasted cacao nibs. Pour it slow and watch the tan foam settle like espresso crema.",
    marks: [
      {
        phrase: "flaked oats",
        noteTitle: "Flaked oats",
        note: "Twenty percent oats in the mash for a pillowy body.",
      },
      {
        phrase: "single-estate cold brew",
        noteTitle: "Chikmagalur coffee",
        note: "Coarse-ground Arabica steeped cold for 18 hours post-ferment.",
      },
      {
        phrase: "cacao nibs.",
        noteTitle: "Roasted cacao",
        note: "Cracked South Indian cacao nibs for dark chocolate warmth.",
      },
    ],
    tastingNotes: [
      {
        title: "ESPRESSO CREMA",
        text: "Freshly pulled dark roast without the astringency.",
        splatColor: "#c9962f",
      },
      {
        title: "DARK CACAO",
        text: "70% bittersweet chocolate lingering on the palate.",
        splatColor: "#3b2216",
      },
      {
        title: "VELVET OAT",
        text: "Thick, creamy mouthfeel from heavy flaked oats.",
        splatColor: "#16120e",
      },
    ],
    colors: {
      can: "#181512",
      canSecondary: "#c9962f",
      labelInk: "#f7e6b8",
      accent: "#c9962f",
      deep: "#140f08",
      lid: "#d4a848",
      liquid: "#1a110b",
      foam: "#d6b07c",
      swipe: ["#c9962f", "#e0b354", "#8f6517", "#3b2a14"],
    },
    motif: "stars",
    breath: "steam",
    ingredients: [
      { kind: "bean", label: "Coffee bean", color: "#4a2c18" },
      { kind: "nib", label: "Cacao nib", color: "#361e12" },
      { kind: "oat", label: "Flaked oat", color: "#e0c898" },
    ],
    leadUnit: "BEANS / SEC",
  },
  {
    id: "golden-hour",
    num: "04",
    name: "Golden Hour",
    canWord: "GOLDEN HOUR",
    style: "Czech Pilsner",
    release: "Batch 031 · Year-round",
    abv: "5.0%",
    ibu: 32,
    volume: "500 ml",
    price: 200,
    serveTemp: 4,
    blurb:
      "Floor-malted Bohemian barley and noble Saaz hops, decoction-mashed for a honeyed malt backbone and crisp lemony snap.",
    pourNote: "golden hour pours liquid amber",
    features: ["Saaz noble hops", "Decoction mashed", "Honeyed malt snap"],
    description:
      "Floor-malted Bohemian barley and noble Saaz hops, decoction-mashed for a honeyed malt backbone and crisp lemony snap. Built for five o'clock sunlight.",
    marks: [
      {
        phrase: "noble Saaz hops,",
        noteTitle: "Bohemian Saaz",
        note: "Spicy, herbal, and lemon-blossom aroma from Czech cones.",
      },
      {
        phrase: "decoction-mashed",
        noteTitle: "Double decoction",
        note: "Traditional copper-kettle boil for rich golden colour.",
      },
      {
        phrase: "lemony snap.",
        noteTitle: "Lemony snap",
        note: "Clean bitterness that invites the next sip immediately.",
      },
    ],
    tastingNotes: [
      {
        title: "WILDFLOWER HONEY",
        text: "Warm cracker and toasted grain sweetness.",
        splatColor: "#e9a800",
      },
      {
        title: "SAAZ SPICE",
        text: "Gentle herbal pepper and meadow grass.",
        splatColor: "#638c32",
      },
      {
        title: "LEMON PEEL",
        text: "Bright, dry snap at the end of every sip.",
        splatColor: "#16120e",
      },
    ],
    colors: {
      can: "#e9a800",
      canSecondary: "#ff7a1a",
      labelInk: "#1d1506",
      accent: "#e9a800",
      deep: "#4c3400",
      lid: "#d7d9dc",
      liquid: "#f2ae1c",
      foam: "#fff9eb",
      swipe: ["#e9a800", "#ffbe26", "#c48400", "#ff7a1a"],
    },
    motif: "rays",
    breath: "sparkle",
    ingredients: [
      { kind: "hop", label: "Saaz hop", color: "#80ad42" },
      { kind: "grain", label: "Barley", color: "#e8be5a" },
      { kind: "lemon", label: "Lemon", color: "#f5d736" },
    ],
    leadUnit: "HOPS / SEC",
  },
  {
    id: "haze",
    num: "05",
    name: "Haze",
    canWord: "HAZE",
    style: "Mango NEIPA",
    release: "Batch 027 · Seasonal",
    abv: "6.8%",
    ibu: 25,
    volume: "500 ml",
    price: 250,
    serveTemp: 6,
    blurb:
      "Alphonso mango puree folded into a pillowy oat-wheat base and saturated with tropical Galaxy hops. Unfiltered juice.",
    pourNote: "haze pours thick nectar",
    features: ["Alphonso mango", "Galaxy dry-hop", "Zero bitterness"],
    description:
      "Alphonso mango puree folded into a pillowy oat-wheat base and saturated with tropical Galaxy hops. Thick, glowing, and unapologetically juicy.",
    marks: [
      {
        phrase: "Alphonso mango puree",
        noteTitle: "Ratnagiri Alphonso",
        note: "Ripe orchard mangoes added during active fermentation.",
      },
      {
        phrase: "pillowy oat-wheat",
        noteTitle: "Oat & wheat cloud",
        note: "Never fined, never filtered — permanent golden haze.",
      },
      {
        phrase: "Galaxy hops.",
        noteTitle: "Galaxy saturation",
        note: "Passionfruit and peach aromatics over soft bitterness.",
      },
    ],
    tastingNotes: [
      {
        title: "RIPE ALPHONSO",
        text: "Lush tropical nectar straight out of the orchard.",
        splatColor: "#ff7a45",
      },
      {
        title: "PASSIONFRUIT",
        text: "Australian Galaxy hops bursting on the nose.",
        splatColor: "#e84a7a",
      },
      {
        title: "SOFT CLOUD",
        text: "Silky oat body with almost zero bite.",
        splatColor: "#16120e",
      },
    ],
    colors: {
      can: "#ff7a45",
      canSecondary: "#f05078",
      labelInk: "#fff6ef",
      accent: "#ff7a45",
      deep: "#592008",
      lid: "#d7d9dc",
      liquid: "#f79526",
      foam: "#fff6e5",
      swipe: ["#ff7a45", "#ff9a68", "#e05524", "#f05078"],
    },
    motif: "halftone",
    breath: "juice",
    ingredients: [
      { kind: "mango", label: "Alphonso mango", color: "#ff9e2c" },
      { kind: "hop", label: "Galaxy hop", color: "#76a844" },
      { kind: "oat", label: "Oat cloud", color: "#ead3a8" },
    ],
    leadUnit: "MANGOES / SEC",
  },
  {
    id: "kokum",
    num: "06",
    name: "Kokum",
    canWord: "KOKUM",
    style: "Pink-Salt Sour",
    release: "Batch 014 · Small batch",
    abv: "4.2%",
    ibu: 8,
    volume: "500 ml",
    price: 220,
    serveTemp: 4,
    blurb:
      "Sun-dried Konkan kokum steeped with wild blackberries and Himalayan pink salt. Tart, ruby-bright, and electric.",
    pourNote: "kokum pours ruby magenta",
    features: ["Konkan kokum", "Himalayan pink salt", "Kettle soured"],
    description:
      "Sun-dried Konkan kokum steeped with wild blackberries and Himalayan pink salt. Tart, ruby-bright, and electric from the very first sip.",
    marks: [
      {
        phrase: "Konkan kokum",
        noteTitle: "Sun-dried kokum",
        note: "Steeped whole for deep crimson colour and tangy fruit.",
      },
      {
        phrase: "wild blackberries",
        noteTitle: "Wild berries",
        note: "Pressed berry juice for a jammy mid-palate.",
      },
      {
        phrase: "Himalayan pink salt.",
        noteTitle: "Pink salt",
        note: "Balances the tartness with a lip-smacking finish.",
      },
    ],
    tastingNotes: [
      {
        title: "TANGY KOKUM",
        text: "Bright coastal sourness that wakes up your palate.",
        splatColor: "#9b2f7c",
      },
      {
        title: "BLACKBERRY",
        text: "Dark jammy berry fruit underneath the tartness.",
        splatColor: "#d94b8c",
      },
      {
        title: "PINK SALT",
        text: "Clean saline sparkle on the finish.",
        splatColor: "#16120e",
      },
    ],
    colors: {
      can: "#9b2f7c",
      canSecondary: "#e26da8",
      labelInk: "#fff2fb",
      accent: "#9b2f7c",
      deep: "#380b2b",
      lid: "#d7d9dc",
      liquid: "#a82468",
      foam: "#fce0ee",
      swipe: ["#9b2f7c", "#bf499e", "#701957", "#e26da8"],
    },
    motif: "rings",
    breath: "sour",
    ingredients: [
      { kind: "kokum", label: "Kokum fruit", color: "#5e183c" },
      { kind: "salt", label: "Pink salt", color: "#f7b5c8" },
      { kind: "berry", label: "Blackberry", color: "#3d122f" },
    ],
    leadUnit: "KOKUMS / SEC",
  },
];

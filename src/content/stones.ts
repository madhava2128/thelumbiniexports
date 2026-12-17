import { type ImageSlotKey } from "./images";

export type StoneCategory = "Colour" | "Finish";

export interface StoneSpecification {
  primaryColor?: string;
  surfaceFinish?: string;
  availableForms?: string;
  finishOptions?: string[];
  recommendedUses?: string[];
  standardThickness?: string[];
  // Optional verified lab test metrics (populate only from confirmed test certificates)
  compressiveStrength?: string;
  waterAbsorption?: string;
  bulkDensity?: string;
}

export interface StoneDetailSection {
  heading: string;
  body: string;
}

export interface StoneItem {
  slug: string;
  name: string;
  h1?: string;
  category: StoneCategory;
  lastUpdated?: string;
  metaTitle: string;
  metaDescription: string;
  shortDescription: string;
  longDescription: string;
  detailSections?: StoneDetailSection[];
  detailNote?: string;
  specifications: StoneSpecification;
  imageKeys: {
    main: ImageSlotKey;
    texture: ImageSlotKey;
    slab: ImageSlotKey;
    application: ImageSlotKey;
  };
}

export const stones: StoneItem[] = [
  {
    slug: "tan-brown",
    name: "Tan Brown",
    category: "Colour",
    lastUpdated: "2026-12-03",
    metaTitle: "Tan Brown Granite",
    metaDescription:
      "Tan Brown granite features reddish-brown crystal flecks on a deep brown base. View slab photos and request a quote from The Lumbini Exports.",
    shortDescription:
      "Tan Brown is a dark natural granite supplied by The Lumbini Exports in Hanamkonda, Telangana, known for reddish-brown crystal flecks on a deep brown base.",
    // TODO(client): confirm quarry origin and batch-specific variation notes
    longDescription:
      "**Tan Brown** stands out for the contrast between its **reddish-brown mineral clusters and its deep brown matrix**. Cut on multi-blade gang saws at the Elkathurthy unit into **18 mm, 20 mm, and 30 mm** thicknesses, Tan Brown is supplied in mirror-polished slabs for kitchen worktops as well as textured stairways and exterior stone facades.",
    specifications: {
      primaryColor: "Dark brown matrix with reddish-brown mineral crystals",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size project formats",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Kitchen Countertops & Worktops",
        "Exterior Staircases & Risers",
        "Monumental & Facade Cladding",
        "Residential Lobby Flooring",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_tan_brown_main",
      texture: "stone_tan_brown_texture",
      slab: "stone_tan_brown_slab",
      application: "stone_tan_brown_application",
    },
  },
  {
    slug: "peacock-brown",
    name: "Peacock Brown",
    category: "Colour",
    lastUpdated: "2026-12-03",
    metaTitle: "Peacock Brown Granite",
    metaDescription:
      "Peacock Brown granite offers warm dark-brown tones with even mineral grain. Explore calibrated slab options and request a factory quote.",
    shortDescription:
      "Peacock Brown is a warm natural brown granite offered by The Lumbini Exports in Hanamkonda, Telangana, valued for balanced dark-brown crystal grain.",
    // TODO(client): confirm distinct colour/grain classification vs Tan Brown
    longDescription:
      "**Peacock Brown** brings an **even crystalline grain structure** across wide architectural surfaces, making adjacent slabs straightforward to lay on large commercial floors. The Lumbini Exports saws blocks from regional quarries at the **Elkathurthy processing plant** into calibrated cutter slabs, wide interior floor bays, and heavy-duty counter surfaces.",
    specifications: {
      primaryColor: "Warm dark brown base with uniform interlocking dark grains",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and calibrated interior floor tiles",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Commercial Corridor & Hall Flooring",
        "Bar Counters & Vanity Tops",
        "Interior Wall Panelling",
        "Architectural Skirtings & Borders",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_peacock_brown_main",
      texture: "stone_peacock_brown_texture",
      slab: "stone_peacock_brown_slab",
      application: "stone_peacock_brown_application",
    },
  },
  {
    slug: "royal-blue",
    name: "Royal Blue",
    category: "Colour",
    lastUpdated: "2026-12-17",
    metaTitle: "Royal Blue Granite Slabs",
    metaDescription:
      "Royal Blue granite from The Lumbini Exports: deep dark blue with charcoal grey, cut and polished in Hanamkonda, Telangana. Request a quote.",
    shortDescription:
      "Royal Blue is a deep-toned natural granite supplied by The Lumbini Exports in Hanamkonda, Telangana, combining dark blue crystals with subtle charcoal grey.",
    longDescription:
      "**Royal Blue** offers a **dark, solid visual presence** suited to architectural focal points. Cut and finished at our Elkathurthy unit in Hanamkonda, Telangana, Royal Blue takes a crisp polish for reception counters, high-traffic commercial floors, and feature wall cladding.",
    detailSections: [
      {
        heading: "Appearance",
        body: "Royal Blue pairs deep dark blue with charcoal grey across its natural crystalline surface.",
      },
      {
        heading: "Suitable Uses",
        body: "Suited to feature walls, counters, and commercial floors.",
      },
      {
        heading: "Available Finishes",
        body: "Supplied in polished, Lapotra, and flamed finishes.",
      },
    ],
    detailNote:
      "Natural granite shade and pattern vary between blocks, so the slab should be viewed in natural light before selection.",
    specifications: {
      primaryColor: "Deep blue and charcoal with grey crystalline accents",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size project formats",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Feature Wall Cladding",
        "Countertops & Reception Surfaces",
        "High-Traffic Commercial Flooring",
        "Exterior Architectural Elements",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_royal_blue_main",
      texture: "stone_royal_blue_texture",
      slab: "stone_royal_blue_slab",
      application: "stone_royal_blue_application",
    },
  },
  {
    slug: "safari-blue",
    name: "Safari Blue",
    category: "Colour",
    lastUpdated: "2026-12-03",
    metaTitle: "Safari Blue Granite",
    metaDescription:
      "Safari Blue granite blends cool blue-grey hues with steady mineral movement for wide paving. See slab finishes and ask for a quote.",
    shortDescription:
      "Safari Blue is a cool blue-grey granite supplied by The Lumbini Exports in Hanamkonda, Telangana, showing uniform mineral movement suited to wide paving.",
    longDescription:
      "**Safari Blue** presents a **balanced, neutral blue-grey palette** interwoven with natural mineral veining. Processed at The Lumbini Exports in **Telangana** for domestic construction and ocean freight, Safari Blue transitions smoothly across large-format floor tiling, vanity tops, building facades, and pathway paving.",
    specifications: {
      primaryColor: "Blue-grey background with natural crystalline veining",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size project formats",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Interior Floor Tiling",
        "Vanity Tops & Counters",
        "Building Facades & Cladding",
        "Landscape & Pathway Paving",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_safari_blue_main",
      texture: "stone_safari_blue_texture",
      slab: "stone_safari_blue_slab",
      application: "stone_safari_blue_application",
    },
  },
  {
    slug: "honey-blue",
    name: "Honey Blue",
    category: "Colour",
    lastUpdated: "2026-12-03",
    metaTitle: "Honey Blue Granite",
    metaDescription:
      "Honey Blue pairs warm golden mineral tones with a cool blue-grey crystalline base. Inspect textures and request a direct quarry-unit quote.",
    shortDescription:
      "Honey Blue is a multi-tone granite supplied by The Lumbini Exports in Hanamkonda, Telangana, blending warm golden mineral notes into cool blue-grey stone.",
    longDescription:
      "**Honey Blue** bridges warm interior wood tones and cool neutral architecture by uniting **golden honey crystals with a soft blue-grey matrix**. Every batch cut at The Lumbini Exports in Elkathurthy undergoes **slab gloss inspection** before crating for kitchen islands, hotel lobbies, and decorative stone panels.",
    specifications: {
      primaryColor: "Honey and golden tones blended with blue-grey crystalline structures",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size project formats",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Decorative Wall Panels",
        "Kitchen Islands & Countertops",
        "Hotel & Residential Flooring",
        "Bespoke Architectural Stonework",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_honey_blue_main",
      texture: "stone_honey_blue_texture",
      slab: "stone_honey_blue_slab",
      application: "stone_honey_blue_application",
    },
  },
  {
    slug: "lapotra",
    name: "Lapotra",
    category: "Finish",
    lastUpdated: "2026-12-03",
    metaTitle: "Lapotra Granite Finish",
    metaDescription:
      "Lapotra is an anti-skid granite finish for surfaces where grip matters. See it at The Lumbini Exports in Hanamkonda and request a quote.",
    shortDescription:
      "Lapotra is an anti-skid granite surface finish processed by The Lumbini Exports in Hanamkonda, Telangana, made specifically for outdoor zones where grip matters.",
    longDescription:
      "Produced through **mechanical abrasive brushing** rather than high-gloss buffing, **Lapotra** retains the natural colour of the base granite while creating a **smooth, leathered anti-skid texture**. Specify Lapotra where barefoot or wet-weather traction is essential, including pool decks, open walkways, and entrance ramps.",
    specifications: {
      primaryColor: "Textured granite surface preserving base mineral colour",
      surfaceFinish: "Lapotra (anti-skid textured finish)",
      availableForms: "Slabs, calibrated tiles, and cut-to-size project formats",
      finishOptions: ["Lapotra"],
      recommendedUses: [
        "Surfaces where grip matters",
        "Exterior Paving & Walkways",
        "Pool Decks & Wet Environments",
        "Stair Treads & Entrance Ramps",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_lapotra_main",
      texture: "stone_lapotra_texture",
      slab: "stone_lapotra_slab",
      application: "stone_lapotra_application",
    },
  },
  {
    slug: "flaming",
    name: "Flaming",
    h1: "Flamed Finish Granite",
    category: "Finish",
    lastUpdated: "2026-12-17",
    metaTitle: "Flamed Finish Granite (Flaming)",
    metaDescription:
      "Flamed finish granite, where the upper surface is flame-torched for a rough, high-grip texture. From The Lumbini Exports, Telangana. Request a quote.",
    shortDescription:
      "Flaming is a flamed finish granite processed by The Lumbini Exports in Hanamkonda, Telangana, where the upper layer is flame-torched to give a rough, high-grip texture.",
    longDescription:
      "Applying controlled **high-temperature flame torching** across a sawn granite slab causes the topmost mineral crystals to exfoliate evenly. This **Flaming** finish yields a **rough, high-grip surface** without chemical coatings.",
    detailSections: [
      {
        heading: "What the Finish Is",
        body: "The upper layer of the granite slab is flame-torched, giving a rough, high-grip texture.",
      },
      {
        heading: "Suitable Uses",
        body: "Built for outdoor plazas, walkways, ramps, and exterior stairs where reliable underfoot grip is needed.",
      },
      {
        heading: "How It Differs from Polished",
        body: "A polished finish is smooth and glossy, and a mirror polish can be slippery when wet. Flaming keeps the upper surface rough for traction.",
      },
    ],
    specifications: {
      primaryColor: "Flame-textured matte surface with exposed natural crystals",
      surfaceFinish: "Flamed (thermal torch treated)",
      availableForms: "Slabs, paving stones, and cut-to-size project formats",
      finishOptions: ["Flamed"],
      recommendedUses: [
        "Exterior Paving & Walkways",
        "Driveways & Parking Areas",
        "Ramps & Outdoor Steps",
        "Architectural Facades & Cladding",
      ],
      standardThickness: ["20 mm", "30 mm", "40 mm", "Custom thickness on request"],
    },
    imageKeys: {
      main: "stone_flaming_main",
      texture: "stone_flaming_texture",
      slab: "stone_flaming_slab",
      application: "stone_flaming_application",
    },
  },
];

export function getStoneBySlug(slug: string): StoneItem | undefined {
  return stones.find((stone) => stone.slug === slug);
}

export const collectionPageContent = {
  headerIntro:
    "Browse natural South Indian granite varieties supplied by The Lumbini Exports in **Hanamkonda, Telangana**, precision cut and polished to project specifications.",
  catalogIntroLead:
    "The Lumbini Exports organizes its granite range into natural **Colour** selections and specialized architectural **Finishes** processed in Hanamkonda, Telangana. Colour stones highlight natural mineral crystals from South Indian geological formations, while Lapotra (mechanical brushing) and Flaming (high-temperature flame torching) provide high-traction, slip-resistant surfaces where grip matters.",
};

export const graniteComparisonContent = {
  headerIntro:
    "Side-by-side comparison of granite slab and tile formats, brown and blue stone varieties, and surface finishes cut by The Lumbini Exports in **Hanamkonda, Telangana**.",
  formatsIntro:
    "Choose the stone format that fits your fabrication workflow, countertop span, or paving layout. Standard calibrated thicknesses include **18 mm, 20 mm, and 30 mm**, with 40 mm Flamed paving and custom thicknesses cut on request.",
  brownIntro:
    "Both varieties are **dark brown South Indian granites** processed in 18 mm, 20 mm, and 30 mm thicknesses in Polished, Honed, Lapotra, and Flamed finishes. Their mineral distribution suits different visual priorities.",
};

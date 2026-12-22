import { z } from "zod";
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

export interface StoneTestReport {
  title: string;
  pdf: string;
}

export interface StoneTradeDetails {
  slabSizes?: string;
  thicknessesMm?: number[];
  finishes?: string[];
  containerLoad20ft?: string;
  containerLoad40ft?: string;
  loadingPort?: string;
  incoterms?: string;
  testReports?: StoneTestReport[];
}

export interface StoneItem {
  slug: string;
  name: string;
  h1: string;
  category: StoneCategory;
  lastUpdated?: string;
  metaTitle: string;
  metaDescription: string;
  shortDescription: string;
  cardSummary: string;
  appearance: string;
  typicalUses: string[];
  whereUsedCopy: string[];
  closingCtaCopy: string;
  longDescription: string;
  detailSections?: StoneDetailSection[];
  detailNote?: string;
  specifications: StoneSpecification;
  tradeDetails: StoneTradeDetails;
  imageKeys: {
    main: ImageSlotKey;
    texture: ImageSlotKey;
    slab: ImageSlotKey;
    application: ImageSlotKey;
  };
}

const stoneTestReportSchema = z.object({
  title: z.string().min(1),
  pdf: z.string().min(1),
});

export const stoneTradeDetailsSchema = z.object({
  slabSizes: z.string().min(1).optional(),
  thicknessesMm: z.array(z.number().int().positive()).min(1).optional(),
  finishes: z.array(z.string().min(1)).min(1).optional(),
  containerLoad20ft: z.string().min(1).optional(),
  containerLoad40ft: z.string().min(1).optional(),
  loadingPort: z.string().min(1).optional(),
  incoterms: z.string().min(1).optional(),
  testReports: z.array(stoneTestReportSchema).optional(),
});

export const stoneItemSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  h1: z.string().min(1),
  category: z.enum(["Colour", "Finish"]),
  lastUpdated: z.string().min(1).optional(),
  metaTitle: z.string().min(1),
  metaDescription: z.string().min(115).max(160),
  shortDescription: z.string().min(20),
  cardSummary: z
    .string()
    .refine((val) => {
      const words = val.trim().split(/\s+/).length;
      return words >= 12 && words <= 25;
    }, "cardSummary must be between 12 and 25 words"),
  appearance: z.string().min(5),
  typicalUses: z.array(z.string().min(2)).min(1),
  whereUsedCopy: z.array(z.string().min(10)).min(2).max(3),
  closingCtaCopy: z.string().min(15),
  longDescription: z.string().min(20),
  detailSections: z
    .array(
      z.object({
        heading: z.string().min(1),
        body: z.string().min(1),
      })
    )
    .optional(),
  detailNote: z.string().optional(),
  specifications: z.object({
    primaryColor: z.string().optional(),
    surfaceFinish: z.string().optional(),
    availableForms: z.string().optional(),
    finishOptions: z.array(z.string()).optional(),
    recommendedUses: z.array(z.string()).optional(),
    standardThickness: z.array(z.string()).optional(),
    compressiveStrength: z.string().optional(),
    waterAbsorption: z.string().optional(),
    bulkDensity: z.string().optional(),
  }),
  tradeDetails: stoneTradeDetailsSchema,
  imageKeys: z.object({
    main: z.string().min(1),
    texture: z.string().min(1),
    slab: z.string().min(1),
    application: z.string().min(1),
  }),
});

const rawStones: StoneItem[] = [
  {
    slug: "tan-brown",
    name: "Tan Brown",
    h1: "Tan Brown Granite Slabs",
    category: "Colour",
    lastUpdated: "2026-12-22",
    metaTitle: "Tan Brown Granite Slabs Exporter",
    metaDescription:
      "Tan Brown granite blends bold reddish-brown crystals on a deep brown base. Cut into architectural worktop and step slabs for trade buyers.",
    shortDescription:
      "The Lumbini Exports cuts and polishes Tan Brown Granite Slabs at its Elkathurthy facility in Hanamkonda for domestic builders and overseas buyers.",
    cardSummary:
      "Bold reddish-brown crystals over a deep brown base; calibrated granite slabs suited for worktops, reception counters, steps, and facades.",
    appearance: "bold reddish-brown crystals on a deep brown base",
    typicalUses: ["worktops", "reception counters", "steps", "facades"],
    whereUsedCopy: [
      "Trade buyers select Tan Brown for projects needing bold reddish-brown crystals on a deep brown base across large visible surfaces.",
      "Its high-contrast mineral structure works cleanly across kitchen worktops, reception counters, interior steps, and architectural building facades.",
    ],
    closingCtaCopy:
      "Share your Tan Brown slab quantities, edge thickness, and destination terms so our Hanamkonda estimating team can prepare a factory quote.",
    // TODO(client): confirm quarry origin and batch-specific variation notes
    longDescription:
      "**Tan Brown** stands out for the contrast between its **reddish-brown mineral clusters and its deep brown matrix**. Cut on multi-blade gang saws at the Elkathurthy unit into **18 mm, 20 mm, and 30 mm** thicknesses, Tan Brown is supplied in mirror-polished slabs for kitchen worktops as well as textured stairways and exterior stone facades.",
    specifications: {
      primaryColor: "Dark brown matrix with reddish-brown mineral crystals",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size stone",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Kitchen Countertops & Worktops",
        "Exterior Staircases & Risers",
        "Monumental & Facade Cladding",
        "Residential Lobby Flooring",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Polished", "Flamed", "Lapotra", "Honed"],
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
    h1: "Peacock Brown Granite Slabs",
    category: "Colour",
    lastUpdated: "2026-12-22",
    metaTitle: "Peacock Brown Granite Slabs Exporter",
    metaDescription:
      "Peacock Brown granite offers tight dark-brown grain for wide corridors, hall floors, and wall panelling. Calibrated granite slabs for trade buyers.",
    shortDescription:
      "In Hanamkonda district, The Lumbini Exports saws Peacock Brown blocks into calibrated granite slabs for commercial corridors, countertops, and interior wall panelling.",
    cardSummary:
      "Tight, even dark-brown crystalline grain processed into uniform granite slabs for wide corridors, hall floors, and wall panelling.",
    appearance: "tight, even dark-brown grain",
    typicalUses: ["wide corridors", "hall floors", "wall panelling"],
    whereUsedCopy: [
      "Specifiers turn to Peacock Brown when large interior bays require tight, even dark-brown grain without jarring visual jumps between adjacent slabs.",
      "Builders routinely lay this calibrated brown stone across wide corridors, formal hall floors, and continuous interior wall panelling.",
    ],
    closingCtaCopy:
      "Send your Peacock Brown slab schedules and finish preferences to our Elkathurthy office to receive an itemized factory quotation.",
    // TODO(client): confirm distinct colour/grain classification vs Tan Brown
    longDescription:
      "**Peacock Brown** brings an **even crystalline grain structure** across wide architectural surfaces, making adjacent slabs straightforward to lay on large commercial floors. The Lumbini Exports saws blocks from regional quarries at the **Elkathurthy processing plant** into calibrated cutter slabs, wide interior floor bays, and heavy-duty counter surfaces.",
    specifications: {
      primaryColor: "Warm dark brown base with uniform interlocking dark grains",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and calibrated floor tiles",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Commercial Corridor & Hall Flooring",
        "Bar Counters & Vanity Tops",
        "Interior Wall Panelling",
        "Architectural Skirtings & Borders",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Polished", "Flamed", "Lapotra", "Honed"],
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
    h1: "Royal Blue Granite",
    category: "Colour",
    lastUpdated: "2026-12-22",
    metaTitle: "Royal Blue Granite Slabs",
    metaDescription:
      "Royal Blue granite features deep dark blue crystals with charcoal grey, cut for feature walls, counters, and commercial floor slabs for trade buyers.",
    shortDescription:
      "From our Telangana processing plant in Hanamkonda, The Lumbini Exports prepares Royal Blue slabs for counters, architectural feature walls, and heavy-footfall floors.",
    cardSummary:
      "Deep dark blue stone accented with charcoal grey crystals, cut for feature walls, counters, and commercial floors.",
    appearance: "deep dark blue with charcoal grey",
    typicalUses: ["feature walls", "counters", "commercial floors"],
    whereUsedCopy: [
      "Royal Blue combines deep dark blue with charcoal grey across a dense crystalline surface that holds sharp contrast in large interiors.",
      "Architects and project buyers install this stone across dramatic feature walls, commercial reception counters, and busy lobby floors.",
    ],
    closingCtaCopy:
      "Contact our Telangana unit with your Royal Blue slab count, thickness choice, and delivery requirements for pricing.",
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
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size stone",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Feature Wall Cladding",
        "Countertops & Reception Surfaces",
        "High-Traffic Commercial Flooring",
        "Exterior Architectural Elements",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Polished", "Flamed", "Lapotra", "Honed"],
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
    h1: "Safari Blue Granite Slabs",
    category: "Colour",
    lastUpdated: "2026-12-22",
    metaTitle: "Safari Blue Granite Slabs Exporter",
    metaDescription:
      "Safari Blue granite combines cool blue-grey hues and steady mineral movement for large floor tiles, vanity tops, and slabs for trade buyers.",
    shortDescription:
      "Importers and contractors source Safari Blue granite slabs from The Lumbini Exports in Telangana for large interior tile grids, vanity counters, and paving.",
    cardSummary:
      "Cool blue-grey granite showing steady natural mineral movement across architectural blocks for large floor tiles, vanity tops, and paving.",
    appearance: "cool blue-grey with steady movement",
    typicalUses: ["large floor tiles", "vanity tops", "paving"],
    whereUsedCopy: [
      "Safari Blue displays cool blue-grey tones with steady movement, giving designers a neutral palette that coordinates easily with concrete and steel.",
      "Its restrained pattern suits expansive large floor tiles, bathroom vanity tops, and clean exterior paving zones.",
    ],
    closingCtaCopy:
      "Request factory availability and thickness pricing on Safari Blue granite directly from our processing desk in Telangana.",
    longDescription:
      "**Safari Blue** presents a **balanced, neutral blue-grey palette** interwoven with natural mineral veining. Processed at The Lumbini Exports in **Telangana** for domestic construction and ocean freight, Safari Blue transitions smoothly across large-format floor tiling, vanity tops, building facades, and pathway paving.",
    specifications: {
      primaryColor: "Blue-grey background with natural crystalline veining",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size stone",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Interior Floor Tiling",
        "Vanity Tops & Counters",
        "Building Facades & Cladding",
        "Landscape & Pathway Paving",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Polished", "Flamed", "Lapotra", "Honed"],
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
    h1: "Honey Blue Granite Slabs",
    category: "Colour",
    lastUpdated: "2026-12-22",
    metaTitle: "Honey Blue Granite Slabs Exporter",
    metaDescription:
      "Honey Blue granite mixes warm golden flecks in a blue-grey base, suited for hotel lobbies and kitchen islands. Supplying slabs for trade buyers.",
    shortDescription:
      "At our Hanamkonda stone plant, The Lumbini Exports finishes Honey Blue granite slabs blending warm golden flecks across cool blue-grey stone.",
    cardSummary:
      "Warm golden mineral flecks dispersed through a cool blue-grey matrix for kitchen islands, decorative panels, and hotel lobbies.",
    appearance: "warm golden flecks in blue-grey",
    typicalUses: ["kitchen islands", "decorative panels", "hotel lobbies"],
    whereUsedCopy: [
      "Interior teams specify Honey Blue when warm golden flecks in blue-grey stone help tie dark timber cabinetry and cool metal fixtures together.",
      "This balanced multi-tone granite sees frequent deployment across statement kitchen islands, bespoke decorative panels, and busy hotel lobbies.",
    ],
    closingCtaCopy:
      "Send us your Honey Blue volume targets and finish requirements to obtain an export-ready quote from Hanamkonda.",
    longDescription:
      "**Honey Blue** bridges warm interior wood tones and cool neutral architecture by uniting **golden honey crystals with a soft blue-grey matrix**. Every batch cut at The Lumbini Exports in Elkathurthy undergoes **slab gloss inspection** before crating for kitchen islands, hotel lobbies, and decorative stone panels.",
    specifications: {
      primaryColor: "Honey and golden tones blended with blue-grey crystalline structures",
      surfaceFinish: "Polished, Flamed, or Lapotra",
      availableForms: "Gangsaw slabs, cutter slabs, and cut-to-size stone",
      finishOptions: ["Polished", "Flamed", "Lapotra", "Honed"],
      recommendedUses: [
        "Decorative Wall Panels",
        "Kitchen Islands & Countertops",
        "Hotel & Residential Flooring",
        "Bespoke Architectural Stonework",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Polished", "Flamed", "Lapotra", "Honed"],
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
    h1: "Lapotra Granite Slabs",
    category: "Finish",
    lastUpdated: "2026-12-22",
    metaTitle: "Lapotra Granite Slabs Exporter",
    metaDescription:
      "Lapotra brushed satin-matte granite delivers anti-skid grip for pool surrounds, wet zones, and driveways. Exported as slabs for trade buyers.",
    shortDescription:
      "Processed at Elkathurthy in Telangana by The Lumbini Exports, Lapotra granite slabs receive mechanical brushing for slip-resistant wet areas, walkways, and stairs.",
    cardSummary:
      "Mechanically brushed satin-matte surface offering reliable anti-skid traction across pool surrounds, wet zones, driveways, and exterior stairs.",
    appearance: "brushed satin-matte, anti-skid",
    typicalUses: ["pool surrounds", "wet areas", "driveways", "exterior steps"],
    whereUsedCopy: [
      "Lapotra delivers a brushed satin-matte, anti-skid finish that keeps the natural colour of sawn stone while cutting surface glare.",
      "Landscape contractors choose this slip-resistant finish for pool surrounds, wet deck areas, residential driveways, and exterior steps.",
    ],
    closingCtaCopy:
      "Share your outdoor paving layout or stair schedule in Lapotra finish for direct factory pricing from Telangana.",
    longDescription:
      "Produced through **mechanical abrasive brushing** rather than high-gloss buffing, **Lapotra** retains the natural colour of the base granite while creating a **smooth, leathered anti-skid texture**. Specify Lapotra where barefoot or wet-weather traction is essential, including pool decks, open walkways, and entrance ramps.",
    specifications: {
      primaryColor: "Textured granite surface preserving base mineral colour",
      surfaceFinish: "Lapotra (anti-skid textured finish)",
      availableForms: "Slabs, calibrated tiles, and cut-to-size paving",
      finishOptions: ["Lapotra"],
      recommendedUses: [
        "Surfaces where grip matters",
        "Exterior Paving & Walkways",
        "Pool Decks & Wet Environments",
        "Stair Treads & Entrance Ramps",
      ],
      standardThickness: ["18 mm", "20 mm", "30 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Lapotra"],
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
    h1: "Flamed Finish Granite Slabs",
    category: "Finish",
    lastUpdated: "2026-12-22",
    metaTitle: "Flamed Finish Granite Slabs Exporter",
    metaDescription:
      "Flamed Finish granite has a flame-torched rough, high-grip surface built for exterior plazas, ramps, and walkways. Exported as slabs for trade buyers.",
    shortDescription:
      "Thermal torching at The Lumbini Exports' Elkathurthy unit gives Flamed Finish (Flaming) granite slabs a rough, high-grip surface for outdoor plazas and ramps.",
    cardSummary:
      "Flame-torched upper granite layer producing a rough, high-grip surface suited for open plazas, walkways, ramps, and exterior steps.",
    appearance: "upper surface flame-torched, rough high-grip",
    typicalUses: ["plazas", "walkways", "ramps", "exterior stairs"],
    whereUsedCopy: [
      "Flamed processing leaves the upper surface flame-torched with a rough, high-grip mineral face designed for exposed weather conditions.",
      "Municipal builders and commercial developers specify Flamed Finish granite across public plazas, pedestrian walkways, vehicle ramps, and exterior stairs.",
    ],
    closingCtaCopy:
      "Forward your exterior plaza, ramp, or walkway quantities in Flamed Finish for a tailored quotation from our Elkathurthy unit.",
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
      availableForms: "Slabs, paving stones, and cut-to-size paving",
      finishOptions: ["Flamed"],
      recommendedUses: [
        "Exterior Paving & Walkways",
        "Driveways & Parking Areas",
        "Ramps & Outdoor Steps",
        "Architectural Facades & Cladding",
      ],
      standardThickness: ["20 mm", "30 mm", "40 mm"],
    },
    tradeDetails: {
      thicknessesMm: [18, 20, 30],
      finishes: ["Flamed"],
    },
    imageKeys: {
      main: "stone_flaming_main",
      texture: "stone_flaming_texture",
      slab: "stone_flaming_slab",
      application: "stone_flaming_application",
    },
  },
];

z.array(stoneItemSchema).parse(rawStones);
export const stones: StoneItem[] = rawStones;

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

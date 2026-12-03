import { type ImageSlotKey } from "./images";

export type StoneCategory = "Colour" | "Finish";

export interface StoneSpecification {
  primaryColor?: string;
  surfaceFinish?: string;
  availableForms?: string;
  finishOptions?: string[];
  recommendedUses?: string[];
  standardThickness?: string[];
}

export interface StoneItem {
  slug: string;
  name: string;
  category: StoneCategory;
  lastUpdated?: string;
  metaTitle: string;
  metaDescription: string;
  shortDescription: string;
  longDescription: string;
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
    metaTitle: "Tan Brown Granite | The Lumbini Exports",
    metaDescription:
      "Tan Brown natural granite processed by The Lumbini Exports in Hanamkonda, Telangana. Reddish-brown crystal slabs and tiles for countertops and stairs.",
    shortDescription:
      "Tan Brown is a dark natural granite supplied by The Lumbini Exports in Hanamkonda, Telangana, known for reddish-brown crystal flecks on a deep brown base.",
    // TODO(client): confirm quarry origin and batch-specific variation notes
    longDescription:
      "Tan Brown stands out for the contrast between its reddish-brown mineral clusters and its deep brown matrix. Cut on multi-blade gang saws at the Elkathurthy unit into 18 mm, 20 mm, and 30 mm thicknesses, Tan Brown is supplied in mirror-polished slabs for kitchen worktops as well as textured stairways and exterior stone facades.",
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
    metaTitle: "Peacock Brown Granite | The Lumbini Exports",
    metaDescription:
      "Peacock Brown natural granite processed by The Lumbini Exports in Hanamkonda, Telangana. Even dark brown grain slabs for commercial flooring.",
    shortDescription:
      "Peacock Brown is a warm natural brown granite offered by The Lumbini Exports in Hanamkonda, Telangana, valued for balanced dark-brown crystal grain.",
    // TODO(client): confirm distinct colour/grain classification vs Tan Brown
    longDescription:
      "Peacock Brown brings an even crystalline grain structure across wide architectural surfaces, making adjacent slabs straightforward to lay on large commercial floors. The Lumbini Exports saws blocks from regional quarries at the Elkathurthy processing plant into calibrated cutter slabs, wide interior floor bays, and heavy-duty counter surfaces.",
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
    lastUpdated: "2026-12-03",
    metaTitle: "Royal Blue Granite | The Lumbini Exports",
    metaDescription:
      "Royal Blue natural granite processed by The Lumbini Exports in Hanamkonda, Telangana. Deep blue and charcoal slabs for reception counters and facades.",
    shortDescription:
      "Royal Blue is a deep-toned natural granite supplied by The Lumbini Exports in Hanamkonda, Telangana, combining dark blue crystals with subtle grey charcoal.",
    longDescription:
      "Royal Blue offers a dark, solid visual presence suited to architectural focal points. Finished on a 20-head continuous line polisher in Hanamkonda district, Royal Blue takes a crisp reflective polish for reception counters, high-traffic commercial floors, and feature wall cladding.",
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
    metaTitle: "Safari Blue Granite | The Lumbini Exports",
    metaDescription:
      "Safari Blue natural granite processed by The Lumbini Exports in Hanamkonda, Telangana. Cool blue-grey veined slabs for vanity tops and landscape paving.",
    shortDescription:
      "Safari Blue is a cool blue-grey granite supplied by The Lumbini Exports in Hanamkonda, Telangana, showing uniform mineral movement suited to wide paving.",
    longDescription:
      "Safari Blue presents a balanced, neutral blue-grey palette interwoven with natural mineral veining. Processed at The Lumbini Exports in Telangana for domestic construction and ocean freight, Safari Blue transitions smoothly across large-format floor tiling, vanity tops, building facades, and pathway paving.",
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
    metaTitle: "Honey Blue Granite | The Lumbini Exports",
    metaDescription:
      "Honey Blue natural granite processed by The Lumbini Exports in Hanamkonda, Telangana. Warm golden honey tones blended with blue-grey mineral grain.",
    shortDescription:
      "Honey Blue is a multi-tone granite supplied by The Lumbini Exports in Hanamkonda, Telangana, blending warm golden mineral notes into cool blue-grey stone.",
    longDescription:
      "Honey Blue bridges warm interior wood tones and cool neutral architecture by uniting golden honey crystals with a soft blue-grey matrix. Every batch cut at The Lumbini Exports in Elkathurthy undergoes slab gloss inspection before crating for kitchen islands, hotel lobbies, and decorative stone panels.",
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
    metaTitle: "Lapotra Anti-Skid Granite | The Lumbini Exports",
    metaDescription:
      "Lapotra anti-skid granite finish processed by The Lumbini Exports in Hanamkonda, Telangana. Brushed slip-resistant granite slabs for pools and walkways.",
    shortDescription:
      "Lapotra is an anti-skid granite surface finish processed by The Lumbini Exports in Hanamkonda, Telangana, made specifically for outdoor zones where grip matters.",
    longDescription:
      "Produced through mechanical abrasive brushing rather than high-gloss buffing, Lapotra retains the natural colour of the base granite while creating a smooth, leathered anti-skid texture. Specify Lapotra where barefoot or wet-weather traction is essential, including pool decks, open walkways, and entrance ramps.",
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
    category: "Finish",
    lastUpdated: "2026-12-03",
    metaTitle: "Flaming Granite Finish | The Lumbini Exports",
    metaDescription:
      "Flaming flame-torched granite finish processed by The Lumbini Exports in Hanamkonda, Telangana. Heavy-duty non-slip paving slabs and outdoor driveways.",
    shortDescription:
      "Flaming is a thermal flame-torched granite finish processed by The Lumbini Exports in Hanamkonda, Telangana, creating a rough, high-grip upper surface.",
    longDescription:
      "Applying controlled high-temperature flame torching across a sawn granite slab causes the topmost mineral crystals to micro-exfoliate evenly. This Flaming finish yields a rugged matte profile without chemical coatings, built in 20 mm to 40 mm profiles for vehicular driveways, civic plazas, and steep exterior ramps.",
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

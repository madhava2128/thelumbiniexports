import type { ImageSlotKey } from "./images";

/**
 * Single configurable proximity label for the Warangal-area landing page.
 * OWNER DECISION: Confirm wording ("near Warangal") with the client; never state
 * the Elkathurthy processing unit is located inside Warangal city.
 */
export const WARANGAL_PROXIMITY_LABEL = "near Warangal";

export interface TelanganaExporterContent {
  eyebrow: string;
  h1: string;
  intro: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  unitAddressLabel: string;
  unitAddressFull: string;
  packingHeading: string;
  packingParagraph: string;
  formatsLine: string;
  varietiesHeading: string;
  varietiesIntro: string;
  quoteChecklistHeading: string;
  quoteChecklistIntro: string;
  quoteChecklistItems: string[];
  enquiryHeading: string;
  enquiryIntro: string;
  enquirySteps: {
    stepNumber: string;
    title: string;
    detail: string;
  }[];
  faqsHeading: string;
  faqs: {
    question: string;
    answer: string;
  }[];
  contactHeading: string;
  imageKeys: {
    dispatch: { key: ImageSlotKey; alt: string; caption: string };
    packaging: { key: ImageSlotKey; alt: string; caption: string };
  };
}

export interface WarangalManufacturersContent {
  eyebrow: string;
  h1: string;
  intro: string;
  unitHeading: string;
  unitParagraphs: string[];
  finishesHeading: string;
  finishesIntro: string;
  finishes: {
    slug: "lapotra" | "flaming";
    title: string;
    summary: string;
    anchorLabel: string;
    imageKey: ImageSlotKey;
    imageAlt: string;
  }[];
  formatsHeading: string;
  formatsIntro: string;
  formatsTable: {
    format: string;
    sizesAndThickness: string;
    typicalUses: string;
  }[];
  solarHeading: string;
  solarParagraph: string;
  faqsHeading: string;
  faqs: {
    question: string;
    answer: string;
  }[];
  solarImage: {
    key: ImageSlotKey;
    alt: string;
    caption: string;
  };
  unitImage: {
    key: ImageSlotKey;
    alt: string;
    caption: string;
  };
}

export const telanganaExporterContent: TelanganaExporterContent = {
  eyebrow: "Direct Factory Export Desk",
  h1: "Granite Exporter in Telangana",
  intro:
    "The Lumbini Exports operates a **natural granite export unit** established in 2023 in **Elkathurthy, Hanamkonda district, Telangana**, supplying builders, distributors, and overseas importers.",
  overviewHeading: "Export Dispatch & Registered Operations",
  overviewParagraphs: [
    "From our processing yard at Elkathurthy Village and Mandal in Hanamkonda District, **Telangana 505476**, consignments are sliced, surface-finished, and inspected before dispatch.",
    "Export documentation, GST invoicing (GSTIN `36AASFT5150GIZV`), and buyer coordination are handled directly by **Kommaraju Srinadh** and our registered corporate office in Waddepally, Hanamkonda.",
  ],
  unitAddressLabel: "Factory & Processing Unit Address",
  unitAddressFull:
    "SyNo 882 B2/2/1/2, 882/B1/1, Elkathurthy Village and Mandal, Hanamkonda District, Telangana 505476, India",
  packingHeading: "Packing & Dispatch Preparation",
  packingParagraph:
    "Processed stone is secured in sturdy wooden crates built to protect slab edges and polished surfaces during road transport and containerized sea freight.",
  formatsLine:
    "Unit cutting formats span gangsaw and cutter slabs in 18, 20, and 30 mm (or custom), calibrated tiles in 300x300, 600x600, and 600x1200 mm (18 or 20 mm), plus 20, 30, and 40 mm cut-to-size pieces and rough blocks.",
  varietiesHeading: "Seven Granite Colours & Finishes for Export",
  varietiesIntro:
    "Select from **five Indian granite colours** and **two textured surface finishes** processed at our Hanamkonda facility.",
  quoteChecklistHeading: "What to Include in a Quote Request",
  quoteChecklistIntro:
    "Preparing these six specification fields upfront helps our sales desk respond with an accurate itemized quotation:",
  quoteChecklistItems: [
    "Stone colour (Tan Brown, Peacock Brown, Royal Blue, Safari Blue, or Honey Blue)",
    "Surface finish (Polished, Lapotra anti-skid, or Flamed finish)",
    "Order format (Gangsaw slabs, Cutter slabs, Calibrated tiles, Cut-to-size, or Rough blocks)",
    "Required thickness (18 mm, 20 mm, 30 mm, 40 mm, or custom cut)",
    "Estimated quantity (square feet, square metres, tonnes, or Full Container Loads)",
    "Target destination (delivery region or port of discharge)",
  ],
  enquiryHeading: "How an Export Quote Works",
  enquiryIntro:
    "Our online Request a Quote wizard collects project specifications in three structured steps:",
  enquirySteps: [
    {
      stepNumber: "01",
      title: "Your requirement",
      detail:
        "Choose your stone from our 7 offerings, pick Polished, Flamed, Lapotra, or custom finish, enter quantity (`sq ft`, `sq m`, `MT`, or Full Container Loads), select thickness, pick slab/tile format, and specify `Ex-Works`, `FOB`, `CIF`, or domestic delivery.",
    },
    {
      stepNumber: "02",
      title: "Your details",
      detail:
        "Provide your full name, company or firm name, work email address, optional phone number, destination country, optional destination port, and architectural cutting notes.",
    },
    {
      stepNumber: "03",
      title: "Review and send",
      detail:
        "Confirm every dimension and shipment detail on one summary screen, accept the Privacy Policy notice, and send the RFQ directly to our Hanamkonda export desk.",
    },
  ],
  faqsHeading: "Frequently asked questions",
  faqs: [
    {
      question: "What details should buyers list when submitting a granite quotation request?",
      answer:
        "Mention your selected granite colour, preferred surface finish, piece format, slab or tile thickness, total quantity, and delivery destination so our team can allocate blocks cleanly.",
    },
    {
      question: "How does The Lumbini Exports crate stone batches for long-distance transit?",
      answer:
        "Every completed lot is braced in timber crates with protective separation designed for domestic highway haulage and loaded ocean containers.",
    },
    {
      question: "Which sizes and thicknesses can export buyers quote alongside slabs?",
      answer:
        "Beside gangsaw and cutter slabs, buyers can order uniform calibrated tiles or heavier 40 mm cut-to-size components and rough quarry blocks.",
    },
    {
      question: "Who coordinates invoicing and dispatch schedules in Hanamkonda?",
      answer:
        "Direct contact Kommaraju Srinadh and our registered Waddepally office manage buyer correspondence and GST invoicing under registration 36AASFT5150GIZV.",
    },
  ],
  contactHeading: "Direct Export Desk Contacts",
  imageKeys: {
    dispatch: {
      key: "infra_delivery_dispatch",
      alt: "Highway export truck staged at The Lumbini Exports bay in Elkathurthy, Telangana",
      caption: "Container and highway haulage dispatch from Elkathurthy, Hanamkonda",
    },
    packaging: {
      key: "infra_delivery_packaging",
      alt: "Wooden export crates packed with calibrated Indian granite slabs for shipment",
      caption: "Timber-crated granite slab bundles braced for port transit",
    },
  },
};

export const warangalManufacturersContent: WarangalManufacturersContent = {
  eyebrow: "Hanamkonda District Processing Unit",
  h1: `Granite Manufacturers ${WARANGAL_PROXIMITY_LABEL}`,
  intro:
    `The Lumbini Exports runs an active **granite cutting and polishing unit** at **Elkathurthy, Hanamkonda district**, located **${WARANGAL_PROXIMITY_LABEL}**, supplying calibrated architectural slabs and exterior finishes.`,
  unitHeading: "Cutting & Surface Finishing Operations",
  unitParagraphs: [
    `Established in 2023 outside city congestion in Elkathurthy Mandal (${WARANGAL_PROXIMITY_LABEL}), our facility combines block handling under an outdoor gantry crane, multi-blade gang slicing, precision bridge edge trimming, and automated continuous line polishing.`,
    "Every batch stays under one processing roof from rough block squaring through final gloss or textured inspection before crating.",
  ],
  finishesHeading: "Anti-Skid Lapotra & Flamed Granite Finishes",
  finishesIntro:
    "Alongside mirror-polished colour granites, our processing line manufactures two **non-coated textured finishes** built for exterior paving, steps, ramps, and wet walkways:",
  finishes: [
    {
      slug: "lapotra",
      title: "Lapotra (Anti-Skid Brushed)",
      summary:
        "Lapotra is produced by mechanically brushing honed granite slabs with abrasive heads, yielding a smooth, leathered anti-skid texture suited to pool decks, covered walkways, and damp entranceways.",
      anchorLabel: "Lapotra granite finish details",
      imageKey: "stone_lapotra_main",
      imageAlt: "Lapotra brushed anti-skid granite slab finished at the Elkathurthy factory",
    },
    {
      slug: "flaming",
      title: "Flamed Finish (Flaming)",
      summary:
        "Using controlled high-temperature flame torching, a flamed finish creates a rugged, matte flame-torched upper surface with exposed natural crystal grip across 20 mm, 30 mm, and 40 mm exterior profiles.",
      anchorLabel: "Flaming flamed finish details",
      imageKey: "stone_flaming_main",
      imageAlt: "Flame-torched flamed finish granite slab showing rough matte crystal grip",
    },
  ],
  solarHeading: "Rooftop Solar at the Processing Shed",
  solarParagraph:
    "Photovoltaic solar panels are mounted directly across the pitched roof of our Elkathurthy factory shed alongside daily cutting and polishing operations.",
  formatsHeading: "Processed Formats & Standard Thicknesses",
  formatsIntro:
    "Every granite colour processed at our Elkathurthy unit can be dimensioned into slabs, calibrated floor and wall tiles, cut-to-size architectural pieces, or rough blocks.",
  formatsTable: [
    {
      format: "Gangsaw slabs",
      sizesAndThickness: "18 mm, 20 mm, 30 mm, or custom",
      typicalUses: "Kitchen islands, long countertops, lobby walls",
    },
    {
      format: "Cutter slabs",
      sizesAndThickness: "18 mm, 20 mm, 30 mm, or custom",
      typicalUses: "Stair treads, window sills, vanity tops",
    },
    {
      format: "Calibrated tiles",
      sizesAndThickness: "300x300, 600x600, 600x1200 mm in 18 mm, 20 mm, or custom",
      typicalUses: "Interior floors, corridors, wall cladding",
    },
    {
      format: "Cut-to-size and blocks",
      sizesAndThickness: "20 mm, 30 mm, 40 mm, or rough blocks",
      typicalUses: "Driveways, plazas, facades, wholesale processing",
    },
  ],
  faqsHeading: "Frequently asked questions",
  faqs: [
    {
      question: "Where does The Lumbini Exports operate relative to Warangal?",
      answer:
        "Established in 2023, our cutting and polishing shed sits in Elkathurthy Mandal, Hanamkonda district, positioned near Warangal along rural quarry corridors.",
    },
    {
      question: "How is Lapotra finish different from flamed granite at the unit?",
      answer:
        "Lapotra achieves a smooth leathered satin grip under abrasive brushes, whereas flame torching yields a coarser crystalline face suited to heavy outdoor traction.",
    },
    {
      question: "Which granite colours are sliced and polished on site?",
      answer:
        "Our multi-cutter and line polisher process Tan Brown, Peacock Brown, Royal Blue, Safari Blue, and Honey Blue raw blocks into project-ready surfaces.",
    },
    {
      question: "Are tiles processed in addition to large granite slabs?",
      answer:
        "Yes, alongside gangsaw and cutter slabs, the unit trims calibrated 300x300, 600x600, and 600x1200 mm tiles in 18 or 20 mm thicknesses.",
    },
  ],
  solarImage: {
    key: "company_solar",
    alt: "Photovoltaic rooftop solar array installed over the Elkathurthy granite shed roof",
    caption: "Rooftop solar installation mounted on the Elkathurthy processing building",
  },
  unitImage: {
    key: "company_unit_exterior",
    alt: "Outdoor granite block yard and covered processing building in Elkathurthy, Hanamkonda district",
    caption: `Elkathurthy processing yard and gantry crane ${WARANGAL_PROXIMITY_LABEL}`,
  },
};

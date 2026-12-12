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
  varietiesHeading: string;
  varietiesIntro: string;
  enquiryHeading: string;
  enquiryIntro: string;
  enquirySteps: {
    stepNumber: string;
    title: string;
    detail: string;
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
  solarHeading: string;
  solarParagraph: string;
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
    "From our processing yard at Elkathurthy Village and Mandal in Hanamkonda District, **Telangana 505476**, consignments are sliced, surface-finished, inspected, and crated in wooden export bundles ready for domestic road transport or containerised sea freight.",
    "Export documentation, GST invoicing (GSTIN `36AASFT5150GIZV`), and buyer coordination are handled directly by **Kommaraju Srinadh** and our registered corporate office in Waddepally, Hanamkonda.",
  ],
  unitAddressLabel: "Factory & Processing Unit Address",
  unitAddressFull:
    "SyNo 882 B2/2/1/2, 882/B1/1, Elkathurthy Village and Mandal, Hanamkonda District, Telangana 505476, India",
  varietiesHeading: "Seven Granite Colours & Finishes for Export",
  varietiesIntro:
    "Select from **five Indian granite colours** and **two textured surface finishes** processed to calibrated export dimensions (`18 mm`, `20 mm`, `30 mm`, or custom cut-to-size).",
  enquiryHeading: "How an Export Quote Works",
  enquiryIntro:
    "Our online Request a Quote wizard collects project specifications in three structured steps so quotations return without missing dimensions or freight terms:",
  enquirySteps: [
    {
      stepNumber: "01",
      title: "Your requirement",
      detail:
        "Choose your stone from our 7 offerings, pick Polished, Flamed, Lapotra, or custom finish, enter quantity (`sq ft`, `sq m`, `MT`, or Full Container Loads), select thickness (`18 mm`, `20 mm`, `30 mm`, or custom), pick slab/tile format, and specify `Ex-Works`, `FOB`, `CIF`, or domestic delivery.",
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

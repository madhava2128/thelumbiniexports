import { type ImageSlotKey } from "./images";

/**
 * Infrastructure and Processing Facility Content for The Lumbini Exports.
 * Sourced strictly from verified client facts:
 * - Unit: SyNo 882 B2/2/1/2 882/B1/1, Elkathurthy Mandal, Hanamkonda, Telangana 505476, India.
 * - Established: 2023.
 * - Capabilities: Granite cutting, polishing, and export preparation.
 */

export interface InfrastructurePhotoCard {
  id: string;
  sideHeading: string;
  description: string;
  imageKey: ImageSlotKey;
}

export interface InfrastructureSection {
  id: "machines" | "facilities" | "delivery";
  anchor: string;
  navLabel: string;
  eyebrow: string;
  heading: string;
  intro: string;
  cards: InfrastructurePhotoCard[];
}

export interface InfrastructurePageContent {
  header: {
    eyebrow: string;
    title: string;
    intro: string;
  };
  sections: InfrastructureSection[];
  closingCta: {
    eyebrow: string;
    headline: string;
    description: string;
    primaryCta: {
      label: string;
      href: string;
    };
    secondaryCta: {
      label: string;
      href: string;
    };
  };
}

export const infrastructureSections: InfrastructureSection[] = [
  {
    id: "machines",
    anchor: "machines",
    navLabel: "Cutting Machinery",
    eyebrow: "Processing Machinery",
    heading: "Machines",
    intro:
      "The Lumbini Exports processing unit in Elkathurthy, Hanamkonda, Telangana operates **block sawing, multi-blade cutting, and continuous line polishing machinery** for natural granite.",
    cards: [
      {
        id: "multi-cutter",
        sideHeading: "Multi-cutter",
        description:
          "14-blade multi-cutter machine slicing raw granite blocks into calibrated dimensional slabs.",
        imageKey: "infra_multi_cutter",
      },
      {
        id: "polishing-line",
        sideHeading: "Line polishing",
        description:
          "20-head continuous line polishing machine applying progressive abrasives for calibrated slab gloss.",
        imageKey: "infra_polishing_line",
      },
      {
        id: "edge-cutter",
        sideHeading: "Edge cutting",
        description:
          "Precision edge cutting bridge saws trimming granite slabs to exact project dimensions.",
        imageKey: "infra_edge_cutter",
      },
    ],
  },
  {
    id: "facilities",
    anchor: "facilities",
    navLabel: "Operations & Facilities",
    eyebrow: "Unit Grounds & Operations",
    heading: "Operations & Facilities",
    intro:
      "Located at Elkathurthy Mandal in Hanamkonda, Telangana, The Lumbini Exports coordinates raw granite block staging, covered processing, and dimensional sorting.",
    cards: [
      {
        id: "raw-material-yard",
        sideHeading: "Raw material yard",
        description:
          "Open-air block storage yard equipped with an overhead gantry crane for heavy granite block staging.",
        imageKey: "infra_raw_yard",
      },
      {
        id: "processing-bay",
        sideHeading: "Processing bay",
        description:
          "Covered industrial bays housing slab cutting, calibration, water handling, and finishing machinery.",
        imageKey: "infra_processing_bay",
      },
      {
        id: "inspection-area",
        sideHeading: "Inspection area",
        description:
          "Dedicated quality inspection area for surface gloss verification, diagonal accuracy, and slab sorting.",
        imageKey: "infra_inspection_area",
      },
      {
        id: "rooftop-solar",
        sideHeading: "Rooftop solar",
        description:
          "Solar panels installed on The Lumbini Exports factory roof in Elkathurthy, Hanamkonda, Telangana.",
        imageKey: "infra_rooftop_solar",
      },
    ],
  },
  {
    id: "delivery",
    anchor: "delivery",
    navLabel: "Packaging & Dispatch",
    eyebrow: "Packaging & Logistics",
    heading: "Delivery",
    intro:
      "Careful preparation for **domestic road haulage and international ocean freight** through major Indian container ports.",
    cards: [
      {
        id: "crate-packing",
        sideHeading: "Crate packaging",
        description:
          "Sturdy wooden crating with protective lining and corner reinforcement for slab protection during transit.",
        imageKey: "infra_delivery_packaging",
      },
      {
        id: "loading",
        sideHeading: "Loading",
        description:
          "Loading crated granite slabs securely onto transport flatbeds and shipping containers.",
        imageKey: "infra_delivery_loading",
      },
      {
        id: "dispatch-transit",
        sideHeading: "Dispatch & transport",
        description:
          "Freight coordination for domestic project deliveries and transit to container port terminals.",
        imageKey: "infra_delivery_dispatch",
      },
    ],
  },
];

export const infrastructureContent: InfrastructurePageContent = {
  header: {
    eyebrow: "Processing Unit & Operations",
    title: "Granite Factory and Infrastructure",
    intro:
      "Infrastructure overview of The Lumbini Exports **granite cutting and polishing unit** in **Elkathurthy, Hanamkonda, Telangana**.",
  },
  sections: infrastructureSections,
  closingCta: {
    eyebrow: "Direct Factory Supply",
    headline: "Need Custom Dimensions or Bulk Stone Supply?",
    description:
      "The Lumbini Exports processing unit in Hanamkonda, Telangana fabricates slabs, tiles, and raw blocks to project cutting lists.",
    primaryCta: {
      label: "Send your quote enquiry",
      href: "/get-quote",
    },
    secondaryCta: {
      label: "View Granite Collection",
      href: "/collection",
    },
  },
};

export const qualityInspectionContent = {
  headerIntro:
    "How The Lumbini Exports handles raw granite block staging, **multi-cutter thickness calibration**, surface finishing, and **pre-dispatch inspection** at our Elkathurthy, Hanamkonda unit.",
  workflowIntro:
    "**Established in 2023** in Elkathurthy Mandal, Hanamkonda, our facility keeps sawing, surface finishing, inspection, and packaging under one roof so every order follows a consistent fabrication sequence.",
};

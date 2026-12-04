import { type StoneItem } from "./stones";

/**
 * SEO-optimized, server-rendered FAQ data for every public page of The Lumbini Exports.
 * Strictly grounded in confirmed facility, product, and legal facts (no invented claims).
 * Uses canonical internal link labels so cross-page anchor signals remain clean and consistent.
 */

export type FaqAnswerPart = string | { label: string; href: string };

export interface FaqItem {
  id: string;
  question: string;
  answer: FaqAnswerPart[];
}

export interface PageFaqConfig {
  eyebrow: string;
  heading: string;
  description: string;
  items: FaqItem[];
}

export const homeFaqs: PageFaqConfig = {
  eyebrow: "Common Questions",
  heading: "Frequently Asked Questions",
  description:
    "Direct answers on granite varieties, thicknesses, processing capabilities, and quotations from our Hanamkonda unit.",
  items: [
    {
      id: "home-varieties",
      question: "Which granite colours and finishes does The Lumbini Exports supply?",
      answer: [
        "We cut and supply five natural granite colours—",
        { label: "Tan Brown", href: "/collection/tan-brown" },
        ", ",
        { label: "Peacock Brown", href: "/collection/peacock-brown" },
        ", ",
        { label: "Royal Blue", href: "/collection/royal-blue" },
        ", ",
        { label: "Safari Blue", href: "/collection/safari-blue" },
        ", and ",
        { label: "Honey Blue", href: "/collection/honey-blue" },
        "—along with ",
        { label: "Lapotra", href: "/collection/lapotra" },
        " and ",
        { label: "Flaming", href: "/collection/flaming" },
        " anti-skid finishes in our ",
        { label: "View Granite Collection", href: "/collection" },
        " catalog.",
      ],
    },
    {
      id: "home-location",
      question: "Where is The Lumbini Exports granite unit located?",
      answer: [
        "Our cutting and polishing facility operates in Elkathurthy Mandal, Hanamkonda, Telangana (established in 2023), with a registered office in Waddepally, Hanamkonda. Review unit background and directions on our ",
        { label: "Company", href: "/company" },
        " page.",
      ],
    },
    {
      id: "home-thicknesses",
      question: "What granite slab thicknesses and custom dimensions are cut in-house?",
      answer: [
        "Blocks are sliced on our 14-blade multi-cutter into calibrated 18 mm, 20 mm, and 30 mm slabs, plus custom thicknesses and project dimensions trimmed on bridge saws. Explore our machinery on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ", inspect ",
        { label: "Quality & Inspection", href: "/infrastructure/quality-inspection" },
        ", or view side-by-side stone formats on ",
        { label: "Granite Comparison", href: "/granite-comparison" },
        ".",
      ],
    },
    {
      id: "home-quote",
      question: "How do builders, distributors, and importers request a granite quote?",
      answer: [
        "Select your stone, finish, dimensions, and quantity through ",
        { label: "Request a Quote", href: "/get-quote" },
        " to receive itemized quotations directly from our Hanamkonda team.",
      ],
    },
  ],
};

export const companyFaqs: PageFaqConfig = {
  eyebrow: "Unit Questions",
  heading: "Frequently Asked Questions About Our Unit",
  description:
    "Key facts about The Lumbini Exports facility in Elkathurthy Mandal, Hanamkonda, Telangana.",
  items: [
    {
      id: "company-established",
      question: "When was The Lumbini Exports established and where is the factory?",
      answer: [
        "The Lumbini Exports was established in 2023 in Elkathurthy Mandal, Hanamkonda, Telangana (SyNo 882 B2/2/1/2 882/B1/1). See our full facility layout on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "company-machinery",
      question: "What granite processing machinery operates at the Hanamkonda unit?",
      answer: [
        "Our covered bays run a 14-blade multi-cutter for block sawing, a 20-head continuous line polisher for gloss finishing, and precision bridge edge cutters, supported by rooftop solar panels. Inspect equipment details on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "company-range",
      question: "Which natural stones are processed at your facility?",
      answer: [
        "We process natural granite exclusively across five colours and two textured finishes. Browse full specifications in our ",
        { label: "Collection", href: "/collection" },
        ".",
      ],
    },
    {
      id: "company-contact",
      question: "How can I submit project cutting lists or bulk slab inquiries?",
      answer: [
        "Use ",
        { label: "Request a Quote", href: "/get-quote" },
        " with your stone selection, surface finish, thickness, and delivery destination, or review our ",
        { label: "Home", href: "/" },
        " overview.",
      ],
    },
  ],
};

export const collectionFaqs: PageFaqConfig = {
  eyebrow: "Sourcing FAQs",
  heading: "Granite Selection & Specification Questions",
  description:
    "Answers to common questions from builders, architects, and distributors comparing our granite colours and finishes.",
  items: [
    {
      id: "collection-colours-vs-finishes",
      question: "What is the difference between Colour varieties and Lapotra or Flaming finishes?",
      answer: [
        "Colour selections (",
        { label: "Tan Brown", href: "/collection/tan-brown" },
        ", ",
        { label: "Peacock Brown", href: "/collection/peacock-brown" },
        ", ",
        { label: "Royal Blue", href: "/collection/royal-blue" },
        ", ",
        { label: "Safari Blue", href: "/collection/safari-blue" },
        ", ",
        { label: "Honey Blue", href: "/collection/honey-blue" },
        ") define the mineral base, while ",
        { label: "Lapotra", href: "/collection/lapotra" },
        " (mechanically brushed) and ",
        { label: "Flaming", href: "/collection/flaming" },
        " (flame-torched) are anti-skid surface treatments applied where slip resistance is needed.",
      ],
    },
    {
      id: "collection-thickness",
      question: "What calibrated thicknesses are cut at the Elkathurthy unit?",
      answer: [
        "Standard calibrated thicknesses include 18 mm, 20 mm, and 30 mm sliced on our 14-blade multi-cutter, with custom thicknesses available on project request. See our sawing setup on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "collection-forms",
      question: "Which slab and tile formats can be ordered?",
      answer: [
        "We supply gangsaw slabs, cutter slabs, calibrated tiles, and cut-to-size architectural pieces trimmed to schedule. Learn about our unit capacity and setup on ",
        { label: "Company", href: "/company" },
        ".",
      ],
    },
    {
      id: "collection-rfq",
      question: "How do I request pricing for multiple granite colours or finishes?",
      answer: [
        "Submit your preferred stone, surface finish, thickness, and quantity on ",
        { label: "Request a Quote", href: "/get-quote" },
        " to receive an itemized factory quotation.",
      ],
    },
  ],
};

export const infrastructureFaqs: PageFaqConfig = {
  eyebrow: "Facility Questions",
  heading: "Machinery, Inspection & Dispatch FAQs",
  description:
    "Technical answers on cutting equipment, solar operations, quality checks, and crated dispatch at our Hanamkonda plant.",
  items: [
    {
      id: "infra-machines",
      question: "Which sawing and polishing machines run inside the Hanamkonda unit?",
      answer: [
        "Primary block slicing uses a 14-blade multi-cutter, polishing runs on a 20-head continuous line polisher, and project dimensions are trimmed on bridge edge cutters. See all stones processed on these lines in ",
        { label: "Collection", href: "/collection" },
        ".",
      ],
    },
    {
      id: "infra-inspection",
      question: "How are slabs inspected before crating and dispatch?",
      answer: [
        "Processed slabs move to our dedicated inspection bay for gloss verification, diagonal accuracy checks, and dimensional sorting before crating. Read more about our team and facility on ",
        { label: "Company", href: "/company" },
        ".",
      ],
    },
    {
      id: "infra-solar",
      question: "Does the Elkathurthy processing unit use solar power?",
      answer: [
        "Yes. Rooftop solar panels are installed on our Elkathurthy factory roof to support daily stone cutting and polishing operations. Visit ",
        { label: "Home", href: "/" },
        " or ",
        { label: "Company", href: "/company" },
        " for unit details.",
      ],
    },
    {
      id: "infra-custom-cutting",
      question: "Can I order custom cut-to-size stone dimensions for a specific schedule?",
      answer: [
        "Yes. Share your cutting list, thickness, and finish requirements via ",
        { label: "Request a Quote", href: "/get-quote" },
        " for factory sizing and quotation.",
      ],
    },
  ],
};

export const quoteFaqs: PageFaqConfig = {
  eyebrow: "RFQ Guidance",
  heading: "Granite Quotation FAQs",
  description:
    "Helpful answers before you submit a quotation request to The Lumbini Exports.",
  items: [
    {
      id: "quote-details",
      question: "What information helps us prepare an accurate granite quote?",
      answer: [
        "Include the granite variety or finish from our ",
        { label: "Collection", href: "/collection" },
        ", preferred thickness (18 mm, 20 mm, 30 mm, or custom), slab or tile dimensions, total quantity, and delivery location.",
      ],
    },
    {
      id: "quote-finishes",
      question: "Which surface finishes can be selected in a quotation request?",
      answer: [
        "You can specify mirror-polished slabs, honed finishes, ",
        { label: "Lapotra", href: "/collection/lapotra" },
        " brushed anti-skid surfaces, or ",
        { label: "Flaming", href: "/collection/flaming" },
        " flame-torched textures produced on our ",
        { label: "Infrastructure", href: "/infrastructure" },
        " lines.",
      ],
    },
    {
      id: "quote-response",
      question: "How is my quote inquiry processed after submission?",
      answer: [
        "Submitted RFQs are routed directly to our Hanamkonda sales contact with itemized pricing details sent by email. Learn more about our unit on ",
        { label: "Company", href: "/company" },
        ".",
      ],
    },
    {
      id: "quote-terms-privacy",
      question: "Where can I review quotation terms and how my inquiry data is handled?",
      answer: [
        "Quotation non-binding terms and natural stone variation notices are detailed in our ",
        { label: "Terms & Conditions", href: "/terms" },
        ", and inquiry data handling is explained in our ",
        { label: "Privacy Policy", href: "/privacy" },
        ".",
      ],
    },
  ],
};

export const siteMapFaqs: PageFaqConfig = {
  eyebrow: "Directory Help",
  heading: "Website Navigation FAQs",
  description:
    "Quick pointers for finding granite varieties, unit infrastructure, and quotation forms across our site.",
  items: [
    {
      id: "sitemap-browse",
      question: "Where can I compare all granite colours and anti-skid finishes?",
      answer: [
        "Visit ",
        { label: "Collection", href: "/collection" },
        " to filter all five natural granite colours and our ",
        { label: "Lapotra", href: "/collection/lapotra" },
        " and ",
        { label: "Flaming", href: "/collection/flaming" },
        " finishes, or start from ",
        { label: "Home", href: "/" },
        ".",
      ],
    },
    {
      id: "sitemap-factory",
      question: "Where are factory address, machinery, and solar details published?",
      answer: [
        "Address, GSTIN, and unit background appear on ",
        { label: "Company", href: "/company" },
        ", while sawing, polishing, and dispatch setups are documented on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "sitemap-quote",
      question: "How do I send a commercial or architectural stone inquiry?",
      answer: [
        "Open ",
        { label: "Request a Quote", href: "/get-quote" },
        " to configure your granite variety, thickness, dimensions, and quantity.",
      ],
    },
  ],
};

export const termsFaqs: PageFaqConfig = {
  eyebrow: "Policy Summary",
  heading: "Terms & Conditions FAQs",
  description:
    "Plain-language summary of how quotations, stone variations, and site policies work on The Lumbini Exports website.",
  items: [
    {
      id: "terms-binding",
      question: "Is submitting the online quote form a binding purchase contract?",
      answer: [
        "No. Inquiries sent through ",
        { label: "Request a Quote", href: "/get-quote" },
        " are non-binding requests; binding supply agreements are formed only upon a signed proforma invoice or sales contract.",
      ],
    },
    {
      id: "terms-variation",
      question: "Why do natural granite slabs vary from catalog photos?",
      answer: [
        "Every granite block is naturally formed, so mineral grain and veining vary between batches. Browse indicative photography across our ",
        { label: "Collection", href: "/collection" },
        " and verify processing details on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "terms-privacy-link",
      question: "Where can I read how submitted contact details are protected?",
      answer: [
        "Review our ",
        { label: "Privacy Policy", href: "/privacy" },
        " or find company registration details on ",
        { label: "Company", href: "/company" },
        ".",
      ],
    },
  ],
};

export const privacyFaqs: PageFaqConfig = {
  eyebrow: "Data Handling FAQs",
  heading: "Privacy Policy FAQs",
  description:
    "Clear answers on what details we collect through quote inquiries and how to contact us regarding your data.",
  items: [
    {
      id: "privacy-data",
      question: "What information is collected when I request a granite quote?",
      answer: [
        "We collect only the contact and project details you enter on ",
        { label: "Request a Quote", href: "/get-quote" },
        " (such as name, email, phone, stone choice, and quantity) so our sales team can respond.",
      ],
    },
    {
      id: "privacy-use",
      question: "How are my inquiry details transmitted and used?",
      answer: [
        "Inquiry submissions are delivered by email solely to prepare your quotation and coordinate your granite requirement. See ",
        { label: "Terms & Conditions", href: "/terms" },
        " for website usage terms.",
      ],
    },
    {
      id: "privacy-contact",
      question: "How can I request updates or deletion of my inquiry records?",
      answer: [
        "Email thelumbiniexports@gmail.com or reach our Hanamkonda office listed on ",
        { label: "Company", href: "/company" },
        " and ",
        { label: "Home", href: "/" },
        ".",
      ],
    },
  ],
};

export const graniteComparisonFaqs: PageFaqConfig = {
  eyebrow: "Comparison FAQs",
  heading: "Granite Format & Colour Selection FAQs",
  description:
    "Common buyer questions when choosing between slab formats, brown granites, blue granites, and anti-skid finishes.",
  items: [
    {
      id: "cmp-tan-vs-peacock",
      question: "How do Tan Brown and Peacock Brown differ in appearance?",
      answer: [
        { label: "Tan Brown", href: "/collection/tan-brown" },
        " shows pronounced reddish-brown crystal flecks against a deep brown base, while ",
        { label: "Peacock Brown", href: "/collection/peacock-brown" },
        " has an even, tighter dark-brown mineral grain suited to wide corridors and continuous flooring.",
      ],
    },
    {
      id: "cmp-blue-varieties",
      question: "Which blue granite works best for dark feature walls versus wide paving?",
      answer: [
        { label: "Royal Blue", href: "/collection/royal-blue" },
        " offers deep blue-charcoal tone for reception counters and feature walls, ",
        { label: "Safari Blue", href: "/collection/safari-blue" },
        " provides steady cool blue-grey movement for wide floor paving, and ",
        { label: "Honey Blue", href: "/collection/honey-blue" },
        " blends warm golden flecks into a blue-grey matrix.",
      ],
    },
    {
      id: "cmp-formats",
      question: "What is the difference between gangsaw slabs, cutter slabs, and calibrated tiles?",
      answer: [
        "Gangsaw and cutter slabs cover full countertop and cladding spans in 18 mm, 20 mm, or 30 mm thicknesses, while calibrated tiles (300×300, 600×600, 600×1200 mm) and cut-to-size pieces arrive trimmed to architectural schedules. Inspect our sawing lines on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "cmp-quote",
      question: "Can I quote multiple granite formats or finishes in one inquiry?",
      answer: [
        "Yes. Specify your stone variety, format, thickness, and finish on ",
        { label: "Request a Quote", href: "/get-quote" },
        " or browse individual specifications in ",
        { label: "Collection", href: "/collection" },
        ".",
      ],
    },
  ],
};

export const qualityInspectionFaqs: PageFaqConfig = {
  eyebrow: "Inspection FAQs",
  heading: "Quality Control & Pre-Dispatch FAQs",
  description:
    "How The Lumbini Exports handles raw block staging, thickness calibration, finish checks, and crating in Elkathurthy.",
  items: [
    {
      id: "qi-calibration",
      question: "How does the Hanamkonda unit calibrate slab thickness?",
      answer: [
        "Raw granite blocks are sliced on a 14-blade multi-cutter into calibrated 18 mm, 20 mm, 30 mm, or custom thicknesses before moving to polishing or texturing. Review our equipment on ",
        { label: "Infrastructure", href: "/infrastructure" },
        ".",
      ],
    },
    {
      id: "qi-checks",
      question: "What is checked in the finished slab inspection bay?",
      answer: [
        "Finished slabs are sorted in a dedicated inspection area for surface gloss uniformity, clean edge profiles, and diagonal accuracy prior to crating. Learn about our unit on ",
        { label: "Company", href: "/company" },
        ".",
      ],
    },
    {
      id: "qi-finishes",
      question: "Are anti-skid finishes produced in-house under the same quality checks?",
      answer: [
        "Yes. Mirror polishing (20-head line polisher), mechanically brushed ",
        { label: "Lapotra", href: "/collection/lapotra" },
        ", and flame-torched ",
        { label: "Flaming", href: "/collection/flaming" },
        " are all processed and inspected in Elkathurthy. Compare formats on ",
        { label: "Granite Comparison", href: "/granite-comparison" },
        ".",
      ],
    },
    {
      id: "qi-dispatch",
      question: "How are inspected slabs prepared for road or sea dispatch?",
      answer: [
        "Verified slabs are bundled in wooden crates with protective lining and corner reinforcement before flatbed or container dispatch. Submit project requirements via ",
        { label: "Request a Quote", href: "/get-quote" },
        ".",
      ],
    },
  ],
};

/**
 * Generates SEO-optimized FAQs tailored to any stone detail page (/collection/[slug]).
 */
export function getStoneFaqs(stone: StoneItem): PageFaqConfig {
  const thicknesses =
    stone.specifications.standardThickness?.join(", ") || "18 mm, 20 mm, and 30 mm";
  const uses =
    stone.specifications.recommendedUses?.slice(0, 3).join(", ") ||
    "flooring, countertops, and architectural cladding";

  const finishAnswer: FaqAnswerPart[] =
    stone.category === "Colour"
      ? [
          `${stone.name} granite is processed in mirror-gloss Polished, Honed, `,
          { label: "Lapotra", href: "/collection/lapotra" },
          " (brushed anti-skid), and ",
          { label: "Flaming", href: "/collection/flaming" },
          " (flame-torched) finishes at our Elkathurthy unit.",
        ]
      : [
          `The ${stone.name} finish can be applied across our natural South Indian granite colours in `,
          { label: "Collection", href: "/collection" },
          ", including ",
          { label: "Tan Brown", href: "/collection/tan-brown" },
          " and ",
          { label: "Royal Blue", href: "/collection/royal-blue" },
          ".",
        ];

  return {
    eyebrow: `${stone.name} FAQs`,
    heading: `Frequently Asked Questions About ${stone.name}`,
    description: `Specification, thickness, finish, and quotation details for ${stone.name} from The Lumbini Exports in Hanamkonda.`,
    items: [
      {
        id: `stone-${stone.slug}-finishes`,
        question:
          stone.category === "Colour"
            ? `Which surface finishes are available for ${stone.name} granite?`
            : `Which granite colours support the ${stone.name} finish?`,
        answer: finishAnswer,
      },
      {
        id: `stone-${stone.slug}-thickness`,
        question: `What thicknesses and slab forms are cut for ${stone.name}?`,
        answer: [
          `${stone.name} is cut on our 14-blade multi-cutter in ${thicknesses}, available as ${stone.specifications.availableForms || "gangsaw slabs, cutter slabs, and cut-to-size formats"}. Review our sawing and polishing lines on `,
          { label: "Infrastructure", href: "/infrastructure" },
          ".",
        ],
      },
      {
        id: `stone-${stone.slug}-uses`,
        question: `Where is ${stone.name} typically used in construction and architecture?`,
        answer: [
          `Common applications include ${uses}. Compare all seven varieties and finishes across our `,
          { label: "Collection", href: "/collection" },
          " or review unit standards on ",
          { label: "Company", href: "/company" },
          ".",
        ],
      },
      {
        id: `stone-${stone.slug}-quote`,
        question: `How do I request factory pricing for ${stone.name}?`,
        answer: [
          "Submit your quantity, thickness, finish, and cutting dimensions on ",
          { label: "Request a Quote", href: "/get-quote" },
          " to get an itemized quote from Hanamkonda.",
        ],
      },
    ],
  };
}

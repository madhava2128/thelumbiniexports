import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { loadRoutesModule } from "./load-routes.mjs";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SVG_WIDTH = 2400;

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildSvgDiagram(routes) {
  const mainRoutes = routes.filter((r) => r.group === "Main");
  const legalRoutes = routes.filter((r) => r.group === "Legal");
  const colourRoutes = routes.filter((r) => r.group === "Collection - Colours");
  const finishRoutes = routes.filter((r) => r.group === "Collection - Finishes");

  const homeRoute = mainRoutes.find((r) => r.path === "/") || mainRoutes[0];
  const level2Routes = [
    ...mainRoutes.filter((r) => r.path !== homeRoute.path),
    ...legalRoutes,
  ];
  const collectionRoute = mainRoutes.find((r) =>
    colourRoutes[0]?.path.startsWith(`${r.path}/`)
  );

  // Layout constants scaled for 2400px width & crisp A4 print readability
  const marginX = 90;
  const usableWidth = SVG_WIDTH - marginX * 2;

  // Level 1 (Home)
  const homeW = 340;
  const homeH = 92;
  const homeX = SVG_WIDTH / 2 - homeW / 2;
  const homeY = 140;

  // Level 2 (7 nodes)
  const l2Count = level2Routes.length;
  const l2Gap = 28;
  const l2BoxW = Math.floor((usableWidth - l2Gap * (l2Count - 1)) / l2Count);
  const l2BoxH = 94;
  const l2Y = 315;
  const l2BusY = homeY + homeH + 42;

  const l2Nodes = level2Routes.map((route, i) => {
    const x = marginX + i * (l2BoxW + l2Gap);
    return {
      route,
      x,
      y: l2Y,
      w: l2BoxW,
      h: l2BoxH,
      cx: x + l2BoxW / 2,
      cy: l2Y + l2BoxH / 2,
    };
  });

  const collectionNode =
    l2Nodes.find((n) => n.route.path === collectionRoute?.path) || l2Nodes[1];

  // Level 3 under Collection: Colours branch & Finishes branch
  const l3Y = 580;
  const groupHeaderY = 492;
  const totalStones = colourRoutes.length + finishRoutes.length;
  const groupInnerGap = 22;
  const groupSeparatorGap = 80;
  const availableStoneW =
    usableWidth -
    groupSeparatorGap -
    Math.max(0, colourRoutes.length - 1) * groupInnerGap -
    Math.max(0, finishRoutes.length - 1) * groupInnerGap;
  const stoneW = Math.min(280, Math.floor(availableStoneW / Math.max(1, totalStones)));
  const stoneH = 92;

  const coloursTotalW =
    colourRoutes.length * stoneW + Math.max(0, colourRoutes.length - 1) * groupInnerGap;
  const finishesTotalW =
    finishRoutes.length * stoneW + Math.max(0, finishRoutes.length - 1) * groupInnerGap;
  const combinedL3W = coloursTotalW + groupSeparatorGap + finishesTotalW;
  const l3StartX = Math.max(marginX, Math.round((SVG_WIDTH - combinedL3W) / 2));

  const colourNodes = colourRoutes.map((route, i) => {
    const x = l3StartX + i * (stoneW + groupInnerGap);
    return {
      route,
      x,
      y: l3Y,
      w: stoneW,
      h: stoneH,
      cx: x + stoneW / 2,
    };
  });

  const finishStartX = l3StartX + coloursTotalW + groupSeparatorGap;
  const finishNodes = finishRoutes.map((route, i) => {
    const x = finishStartX + i * (stoneW + groupInnerGap);
    return {
      route,
      x,
      y: l3Y,
      w: stoneW,
      h: stoneH,
      cx: x + stoneW / 2,
    };
  });

  const coloursCenterX =
    colourNodes.length > 0
      ? (colourNodes[0].cx + colourNodes[colourNodes.length - 1].cx) / 2
      : l3StartX + 100;
  const finishesCenterX =
    finishNodes.length > 0
      ? (finishNodes[0].cx + finishNodes[finishNodes.length - 1].cx) / 2
      : finishStartX + 100;

  const l3MainBusY = l2Y + l2BoxH + 44;
  const l3SubBusY = groupHeaderY + 56;
  const svgHeight = 770;

  const lines = [];

  // Home to Level 2 bus
  const homeCx = SVG_WIDTH / 2;
  lines.push(
    `<line x1="${homeCx}" y1="${homeY + homeH}" x2="${homeCx}" y2="${l2BusY}" stroke="#777C7D" stroke-width="2.2" />`
  );
  if (l2Nodes.length > 1) {
    lines.push(
      `<line x1="${l2Nodes[0].cx}" y1="${l2BusY}" x2="${l2Nodes[l2Nodes.length - 1].cx}" y2="${l2BusY}" stroke="#777C7D" stroke-width="2.2" />`
    );
  }
  for (const node of l2Nodes) {
    lines.push(
      `<line x1="${node.cx}" y1="${l2BusY}" x2="${node.cx}" y2="${node.y}" stroke="#777C7D" stroke-width="2.2" />`
    );
  }

  // Collection node down to Colours and Finishes groups
  lines.push(
    `<line x1="${collectionNode.cx}" y1="${collectionNode.y + collectionNode.h}" x2="${collectionNode.cx}" y2="${l3MainBusY}" stroke="#777C7D" stroke-width="2.2" />`
  );
  lines.push(
    `<line x1="${Math.min(collectionNode.cx, coloursCenterX)}" y1="${l3MainBusY}" x2="${Math.max(collectionNode.cx, finishesCenterX)}" y2="${l3MainBusY}" stroke="#777C7D" stroke-width="2.2" />`
  );
  lines.push(
    `<line x1="${coloursCenterX}" y1="${l3MainBusY}" x2="${coloursCenterX}" y2="${groupHeaderY}" stroke="#777C7D" stroke-width="2.2" />`
  );
  lines.push(
    `<line x1="${finishesCenterX}" y1="${l3MainBusY}" x2="${finishesCenterX}" y2="${groupHeaderY}" stroke="#777C7D" stroke-width="2.2" />`
  );

  // Colours sub-bus
  if (colourNodes.length > 0) {
    lines.push(
      `<line x1="${coloursCenterX}" y1="${groupHeaderY + 34}" x2="${coloursCenterX}" y2="${l3SubBusY}" stroke="#777C7D" stroke-width="2.2" />`
    );
    if (colourNodes.length > 1) {
      lines.push(
        `<line x1="${colourNodes[0].cx}" y1="${l3SubBusY}" x2="${colourNodes[colourNodes.length - 1].cx}" y2="${l3SubBusY}" stroke="#777C7D" stroke-width="2.2" />`
      );
    }
    for (const cNode of colourNodes) {
      lines.push(
        `<line x1="${cNode.cx}" y1="${l3SubBusY}" x2="${cNode.cx}" y2="${cNode.y}" stroke="#777C7D" stroke-width="2.2" />`
      );
    }
  }

  // Finishes sub-bus
  if (finishNodes.length > 0) {
    lines.push(
      `<line x1="${finishesCenterX}" y1="${groupHeaderY + 34}" x2="${finishesCenterX}" y2="${l3SubBusY}" stroke="#777C7D" stroke-width="2.2" />`
    );
    if (finishNodes.length > 1) {
      lines.push(
        `<line x1="${finishNodes[0].cx}" y1="${l3SubBusY}" x2="${finishNodes[finishNodes.length - 1].cx}" y2="${l3SubBusY}" stroke="#777C7D" stroke-width="2.2" />`
      );
    }
    for (const fNode of finishNodes) {
      lines.push(
        `<line x1="${fNode.cx}" y1="${l3SubBusY}" x2="${fNode.cx}" y2="${fNode.y}" stroke="#777C7D" stroke-width="2.2" />`
      );
    }
  }

  function renderCharcoalBox({ route, x, y, w, h, cx }) {
    const cyTitle = y + 38;
    const cyPath = y + 67;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#252827" stroke="#B89555" stroke-width="1.5" />
        <text x="${cx}" y="${cyTitle}" text-anchor="middle" fill="#F3F0E8" font-size="18" font-weight="600">${escapeXml(route.title)}</text>
        <text x="${cx}" y="${cyPath}" text-anchor="middle" fill="#D5CFC3" font-size="15" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace">${escapeXml(route.path)}</text>
      </g>
    `;
  }

  function renderStoneBox({ route, x, y, w, h, cx }) {
    const cyTitle = y + 38;
    const cyPath = y + 67;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#F3F0E8" stroke="#B89555" stroke-width="2.5" />
        <text x="${cx}" y="${cyTitle}" text-anchor="middle" fill="#252827" font-size="17" font-weight="600">${escapeXml(route.title)}</text>
        <text x="${cx}" y="${cyPath}" text-anchor="middle" fill="#4F5455" font-size="13.5" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace">${escapeXml(route.path)}</text>
      </g>
    `;
  }

  function renderGroupPill(cx, y, label) {
    const w = 156;
    const h = 34;
    return `
      <g>
        <rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="17" fill="#53645A" />
        <text x="${cx}" y="${y + 22}" text-anchor="middle" fill="#F3F0E8" font-size="15" font-weight="600" letter-spacing="1">${escapeXml(label.toUpperCase())}</text>
      </g>
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_WIDTH}" height="${svgHeight}" viewBox="0 0 ${SVG_WIDTH} ${svgHeight}">
  <style>
    text { font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <!-- Clean white background for crisp A4 printing -->
  <rect x="0" y="0" width="${SVG_WIDTH}" height="${svgHeight}" fill="#FFFFFF" />
  <rect x="24" y="24" width="${SVG_WIDTH - 48}" height="${svgHeight - 48}" rx="10" fill="none" stroke="#777C7D" stroke-opacity="0.35" stroke-width="1.5" />

  <!-- Diagram Header -->
  <text x="${SVG_WIDTH / 2}" y="78" text-anchor="middle" fill="#252827" font-size="34" font-weight="700" letter-spacing="0.3">
    The Lumbini Exports: Website Structure
  </text>
  <line x1="${SVG_WIDTH / 2 - 220}" y1="98" x2="${SVG_WIDTH / 2 + 220}" y2="98" stroke="#B89555" stroke-width="2.5" />

  <!-- Tree Connectors -->
  ${lines.join("\n  ")}

  <!-- Level 1: Home -->
  ${renderCharcoalBox({ route: homeRoute, x: homeX, y: homeY, w: homeW, h: homeH, cx: homeCx })}

  <!-- Level 2: Primary & Legal Routes -->
  ${l2Nodes.map(renderCharcoalBox).join("\n  ")}

  <!-- Level 3 Labels -->
  ${renderGroupPill(coloursCenterX, groupHeaderY, "Colours")}
  ${renderGroupPill(finishesCenterX, groupHeaderY, "Finishes")}

  <!-- Level 3: Granite Pages -->
  ${colourNodes.map(renderStoneBox).join("\n  ")}
  ${finishNodes.map(renderStoneBox).join("\n  ")}

  <!-- Legend Footer -->
  <g transform="translate(90, ${svgHeight - 58})">
    <rect x="0" y="-14" width="20" height="16" rx="3" fill="#252827" stroke="#B89555" stroke-width="1.2" />
    <text x="30" y="0" fill="#4F5455" font-size="15">Core Website &amp; Legal Pages (${1 + l2Nodes.length})</text>
    <rect x="330" y="-14" width="20" height="16" rx="3" fill="#F3F0E8" stroke="#B89555" stroke-width="2" />
    <text x="360" y="0" fill="#4F5455" font-size="15">Granite Collection Detail Pages (${colourNodes.length + finishNodes.length})</text>
    <text x="${SVG_WIDTH - 180}" y="0" text-anchor="end" fill="#777C7D" font-size="14">Total Public Sitemap Routes: ${routes.length} &bull; Generated from src/lib/routes.ts</text>
  </g>
</svg>
`;
}

function buildMarkdownTable(routes) {
  let md = `# Website Route & Sitemap Table\n\n`;
  md += `Generated directly from \`src/lib/routes.ts\` (${routes.length} public pages).\n\n`;
  md += `| # | URL Path | Page Name | Group |\n`;
  md += `|---|---|---|---|\n`;
  routes.forEach((route, idx) => {
    md += `| ${idx + 1} | \`${route.path}\` | ${route.title} | ${route.group} |\n`;
  });
  return md;
}

async function main() {
  const { getPublicRoutes } = loadRoutesModule();
  const routes = getPublicRoutes();

  const docsDir = path.resolve("docs");
  fs.mkdirSync(docsDir, { recursive: true });

  const svgContent = buildSvgDiagram(routes);
  const svgPath = path.join(docsDir, "sitemap-diagram.svg");
  fs.writeFileSync(svgPath, svgContent, "utf8");
  console.log(`Generated ${svgPath}`);

  const tableMd = buildMarkdownTable(routes);
  const tablePath = path.join(docsDir, "sitemap-table.md");
  fs.writeFileSync(tablePath, tableMd, "utf8");
  console.log(`Generated ${tablePath} (${routes.length} rows)`);

  // Render exact 2400px-wide PNG using headless Chrome CLI (zero extra npm dependencies)
  const pngPath = path.join(docsDir, "sitemap-diagram.png");
  const svgHeight = Number(svgContent.match(/height="(\d+)"/)?.[1] || 770);
  const tmpHtmlPath = path.join(os.tmpdir(), "lumbini-sitemap-diagram.html");

  fs.writeFileSync(
    tmpHtmlPath,
    `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff;overflow:hidden;}</style></head><body>${svgContent}</body></html>`,
    "utf8"
  );

  try {
    execFileSync(
      CHROME_PATH,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--force-device-scale-factor=1",
        "--hide-scrollbars",
        `--window-size=${SVG_WIDTH},${svgHeight}`,
        `--screenshot=${pngPath}`,
        `file://${tmpHtmlPath}`,
      ],
      { stdio: "pipe" }
    );
    console.log(`Generated ${pngPath} (${SVG_WIDTH}x${svgHeight} px)`);
  } finally {
    fs.rmSync(tmpHtmlPath, { force: true });
  }
}

main().catch((err) => {
  console.error("Failed to generate sitemap diagram:", err);
  process.exit(1);
});

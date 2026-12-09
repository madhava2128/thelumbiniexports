import React from "react";

export interface PostTableProps {
  caption: string;
  headers?: string[] | string;
  rows?: string[][] | string;
  children?: React.ReactNode;
}

function parseHeaders(input: string[] | string | undefined): string[] {
  if (Array.isArray(input)) {
    return input.map(String);
  }
  if (typeof input === "string" && input.trim()) {
    try {
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      return input
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function parseRows(input: string[][] | string | undefined): string[][] {
  if (Array.isArray(input)) {
    return input.map((r) => (Array.isArray(r) ? r.map(String) : []));
  }
  if (typeof input === "string" && input.trim()) {
    try {
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) {
        return parsed.map((r) => (Array.isArray(r) ? r.map(String) : []));
      }
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Semantic accessible comparison table for MDX blog posts.
 * Always emits `<caption>` as first child plus `<th scope="col">` and `<th scope="row">`.
 */
export function PostTable({ caption, headers, rows, children }: PostTableProps) {
  const resolvedHeaders = parseHeaders(headers);
  const resolvedRows = parseRows(rows);

  return (
    <div className="my-7 overflow-x-auto rounded-xs border border-stone/25 bg-ivory-surface shadow-xs">
      <table className="w-full border-collapse text-left font-sans text-sm sm:text-base text-obsidian">
        <caption className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-sage border-b border-stone/20 bg-ivory">
          {caption}
        </caption>
        {resolvedHeaders.length > 0 || resolvedRows.length > 0 ? (
          <>
            {resolvedHeaders.length > 0 && (
              <thead>
                <tr className="border-b border-stone/20 bg-ivory-surface">
                  {resolvedHeaders.map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className="px-4 py-3 font-semibold text-obsidian whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            {resolvedRows.length > 0 && (
              <tbody className="divide-y divide-stone/15">
                {resolvedRows.map((row, rowIndex) => (
                  <tr key={`${rowIndex}-${row[0] ?? ""}`}>
                    {row.map((cell, cellIndex) =>
                      cellIndex === 0 ? (
                        <th
                          key={`${rowIndex}-${cellIndex}`}
                          scope="row"
                          className="px-4 py-3 font-medium text-obsidian align-top"
                        >
                          {cell}
                        </th>
                      ) : (
                        <td
                          key={`${rowIndex}-${cellIndex}`}
                          className="px-4 py-3 text-stone-grey-text align-top"
                        >
                          {cell}
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            )}
          </>
        ) : (
          children
        )}
      </table>
    </div>
  );
}

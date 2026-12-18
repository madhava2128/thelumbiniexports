export interface CopyrightYearProps {
  initialYear: number;
}

/**
 * Server component rendering the copyright year without client hydration overhead.
 */
export function CopyrightYear({ initialYear }: CopyrightYearProps) {
  return <span>{initialYear}</span>;
}

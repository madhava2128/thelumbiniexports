import Script from "next/script";

const GTM_ID_REGEX = /^GTM-[A-Z0-9]{6,10}$/;

/**
 * Validates a Google Tag Manager container ID against the `GTM-XXXXXXX` format.
 */
export function getValidGtmId(
  rawId: string | undefined = process.env.NEXT_PUBLIC_GTM_ID
): string | null {
  const trimmed = rawId?.trim();
  if (!trimmed || !GTM_ID_REGEX.test(trimmed)) {
    return null;
  }
  return trimmed;
}

/**
 * Mounts a single Google Tag Manager container (`next/script` with
 * `afterInteractive` strategy plus `<noscript>` body fallback) only when
 * `NEXT_PUBLIC_GTM_ID` is set and valid. Renders nothing otherwise.
 */
export function Tags() {
  const gtmId = getValidGtmId();
  if (!gtmId) {
    return null;
  }

  return (
    <>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
          height={0}
          width={0}
          className="hidden invisible"
          title="Google Tag Manager"
        />
      </noscript>
      <Script id="gtm-datalayer" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
      </Script>
      <Script
        id="gtm-script"
        src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
        strategy="afterInteractive"
      />
    </>
  );
}

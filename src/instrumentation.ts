export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { logQuoteEnvOnStartup } = await import("@/lib/quote-email");
    logQuoteEnvOnStartup();
  }
}

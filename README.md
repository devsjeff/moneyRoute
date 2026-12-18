# MoneyRoute

A Next.js currency converter and money transfer comparison prototype for Malaysia and Singapore.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. The app uses the Next.js App Router and has no required environment variables.

- `npm test` checks conversion, saved pairs, fallback behavior and example quotes.
- `npm run build` creates the production site and checks TypeScript.
- `npm start` serves a production build.
- `node tests/smoke.mjs` runs the production build locally in a fresh headless Edge session. Microsoft Edge must be installed. Pass a site URL to check a deployment instead.

## Rates and links

The browser requests one USD rate table from [Exchangerate.dev](https://exchangerate.dev/free-plan-limits) every five minutes. The keyless feed is delayed by 15 minutes and can be older when markets close. Preserve the visible credit. [Frankfurter](https://frankfurter.dev) provides the daily backup. The last successful table and bookmarked pairs are stored locally in the browser. Amounts stay on the device.

Provider fees, margins and payouts in the comparison dialog are **examples**. No affiliate tracking or payment processing is active. Before using this for commercial comparisons, replace `demoQuotes` and the links in [src/providers.ts](src/providers.ts) with approved quotes, eligible routes and tracking links. Keep partner credentials server-side and update the disclosure alongside any monetized links.

## Assets

The photographs are AI-generated campaign imagery. Wordmarks identify their respective providers, sourced from Wise's [public logo](https://wise.com/public-resources/assets/logos/wise-personal/logo.svg) and [comparison pages](https://wise.com/sg/compare/instarem-exchange-rate). Fonts are self-hosted via Fontsource. The interface uses Lucide and flag-icons.

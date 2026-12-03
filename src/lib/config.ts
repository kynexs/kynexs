export const siteConfig = {
  name: "Kynexs",
  tagline: "The Next Generation",
  description:
    "PUBG and Free Fire registration is open. Build your squad, drop in and prove yourself on the biggest stage. The countdown to match day is on.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kynexs.com",
  // Countdown target (event start). Override with NEXT_PUBLIC_LAUNCH_DATE (ISO 8601).
  launchDate:
    process.env.NEXT_PUBLIC_LAUNCH_DATE ?? "2026-12-19T16:00:00+05:00",
  /** Visible MATCH DAY label (range). Keep in sync with launchDate start time. */
  matchDayLabel: "19 - 20 December 2026 · 4:00 PM PKT",
  nav: [
    { href: "/#features", id: "features", label: "What's Coming" },
    { href: "/#how", id: "how", label: "How It Works" },
    { href: "/#squad", id: "squad", label: "Players" },
    { href: "/#join", id: "join", label: "" },
  ],
  // Add real URLs here; entries without an href render as "soon" chips.
  // Todo -- Add real WhatsApp number and Facebook page URL.
  socials: [
    {
      label: "Facebook",
      href: "https://www.facebook.com/people/Kynexs/61595220321099/",
    },
    { label: "Instagram", href: "https://www.instagram.com/kynexs/" },
    { label: "WhatsApp", href: "https://wa.link/e2gzrw" },
    { label: "Discord", href: "#" },
    // { label: "X", href: "#" },
  ],
} as const;

export type NavItem = (typeof siteConfig.nav)[number];

// Everything an organiser may want to edit before launch lives here.

/** Shown on the Payment step. Replace the placeholders with the real account. */
export const bankDetails = {
  bankName: "UBL Bank",
  accountTitle: "SAMEY TAYYAB",
  accountNumber: "1779 2838 84478",
  iban: "PK81 UNIL 0109 0002 8388 4478",
} as const;

export const easypaisaDetails = {
  walletName: "Easy paisa",
  name: "SAMEY TAYYAB",
  number: "03322445429",
} as const;

function feeFromEnv(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(String(raw ?? "").trim(), 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

const squadFee = feeFromEnv(process.env.NEXT_PUBLIC_SQUAD_FEE, 3000);
const individualFee = feeFromEnv(process.env.NEXT_PUBLIC_INDIVIDUAL_FEE, 990);

export const registrationDetails = {
  squadFee,
  squadFeeText: `${squadFee} is the whole team registration fee.`,
  individualFee,
  individualFeeText: `${individualFee} is the individual registration fee.`,
  /** @deprecated use squadFee — kept for any leftover imports */
  registrationFee: squadFee,
  registrationFeeText: `${squadFee} is the whole team registration fee.`,
};

/** Every rule must be ticked before a squad can submit. 5-7 short rules works best. */
export const tournamentRules = [
  "I will play fair. No cheating, hacks, scripts or teaming with other squads.",
  "No emulators. Every player competes on a real mobile device.",
  "My squad will be on time for every match and check-in.",
  "All players will use the In-Game Names registered in this form.",
  "I will keep my squad's WhatsApp number reachable for match updates.",
  "All the details I provided are true, and my payment slip is genuine.",
  "The organiser's decisions are final.",
  "Participants must arrange and manage their own mobile data / internet. Kynexs is not responsible for connectivity issues. Backup internet may be provided, but your own data connection remains the first priority.",
] as const;

/** individual placement rule. */
export const individualTournamentRules = [
  "I will play fair. No cheating, hacks, scripts or teaming with other players.",
  "No emulators. I will compete only on a real mobile device.",
  "I will be on time for every match and check-in.",
  "I will use the In-Game Name registered in this form.",
  "I will keep my WhatsApp number reachable for match updates.",
  "All the details I provided are true, and my payment slip is genuine.",
  "The organiser's decisions are final.",
  "I accept that the organisers may assign me to any squad, and I will not dispute that assignment on match day.",
  "Participants must arrange and manage their own mobile data / internet. Kynexs is not responsible for connectivity issues. Backup internet may be provided, but your own data connection remains the first priority.",
] as const;

export const confirmationMessage =
  "We have received your details. Your pass will be sent to your WhatsApp number or email within 10-12 hours.";

export const supportContact = {
  email: process.env.OWNER_EMAIL ?? "kynexscomp@gmail.com",
  whatsapp: process.env.SUPPORT_WHATSAPP ?? "+923253376352",
} as const;

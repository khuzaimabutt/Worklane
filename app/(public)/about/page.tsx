import { InfoPage } from "@/components/layout/info-page";

export const metadata = {
  title: "About | Worklane",
  description: "Worklane is a portfolio demonstration of a freelance services marketplace. It is not a trading business, and payments are test payments only.",
};

export default function AboutPage() {
  return (
    <InfoPage
      title="About Worklane"
      intro="Worklane is a portfolio demonstration of a freelance services marketplace. It is not a trading business, and payments are test payments only."
      sections={[
        { heading: "What you can try", body: "Browse and search services, view packages, create an account, place an order, exchange messages, deliver work and leave a review." },
        { heading: "How it is built", body: "Next.js 14 with TypeScript and Tailwind, Supabase for the database, sign-in and storage, Stripe in test mode for payments, and hosting on Vercel." },
        { heading: "About the content", body: "Listings, profiles, reviews and figures shown on the site are demonstration data. No real services are being sold and no real money changes hands." },
      ]}
    />
  );
}

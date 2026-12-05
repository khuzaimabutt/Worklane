import { InfoPage } from "@/components/layout/info-page";

export const metadata = {
  title: "Privacy policy | Worklane",
  description: "Worklane is a portfolio demonstration. Please do not enter sensitive or real personal information.",
};

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy"
      intro="Worklane is a portfolio demonstration. Please do not enter sensitive or real personal information."
      sections={[
        { heading: "What is stored", body: "Account details such as your name, username and email address, and anything you add while using the site, such as profile text, gigs, orders, messages, reviews and uploaded files." },
        { heading: "Where it is handled", body: "The site is hosted on Vercel. The database, sign-in and file storage are provided by Supabase. When the Stripe test form is used, the card fields are handled by Stripe." },
        { heading: "Who can see it", body: "Seller profiles, gigs and reviews are public. The administrator of the demonstration can access stored data." },
        { heading: "Retention", body: "Demonstration data may be changed, reset or removed at any time without notice." },
      ]}
    />
  );
}

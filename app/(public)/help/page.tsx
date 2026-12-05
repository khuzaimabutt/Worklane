import { InfoPage } from "@/components/layout/info-page";

export const metadata = {
  title: "Help center | Worklane",
  description: "Short answers about using this portfolio demonstration.",
};

export default function HelpPage() {
  return (
    <InfoPage
      title="Help center"
      intro="Short answers about using this portfolio demonstration."
      sections={[
        { heading: "Do payments charge real money?", body: "No. Checkout runs in Stripe test mode or as a simulated payment. Do not enter a real card. When the Stripe test form is shown, use the Stripe test card 4242 4242 4242 4242 with any future expiry date and any security code." },
        { heading: "How do I place an order?", body: "Open a service, choose a package and continue to checkout. After the test payment, add your requirements on the order page." },
        { heading: "How do I become a seller?", body: "Sign in, open Become a seller, complete your profile and then create a gig." },
        { heading: "What are the fees?", body: "The demonstration shows a 5.5% buyer service fee and a 20% seller commission. Neither is ever collected as real money." },
        { heading: "Is there a support team?", body: "No. This is a demonstration, so there is no support desk or dispute service behind it." },
      ]}
    />
  );
}

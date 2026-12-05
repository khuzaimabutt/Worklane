import { InfoPage } from "@/components/layout/info-page";

export const metadata = {
  title: "Terms of service | Worklane",
  description: "These terms describe a portfolio demonstration, not a commercial service.",
};

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of use"
      intro="These terms describe a portfolio demonstration, not a commercial service."
      sections={[
        { heading: "No real transactions", body: "Orders, payments, balances and withdrawals are simulated or run in test mode. Nothing on this site creates a contract to buy or sell a service." },
        { heading: "Acceptable use", body: "Do not upload unlawful, harmful or confidential material, do not use real card details, and do not attempt to disrupt the site." },
        { heading: "No guarantees", body: "The site is provided as it is. It may change, be unavailable or be taken down at any time, and stored data may be deleted." },
      ]}
    />
  );
}

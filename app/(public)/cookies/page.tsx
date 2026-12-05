import { InfoPage } from "@/components/layout/info-page";

export const metadata = {
  title: "Cookie policy | Worklane",
  description: "This portfolio demonstration uses cookies mainly to keep you signed in.",
};

export default function CookiesPage() {
  return (
    <InfoPage
      title="Cookies"
      intro="This portfolio demonstration uses cookies mainly to keep you signed in."
      sections={[
        { heading: "Sign-in cookies", body: "Supabase sets cookies that hold your session after you sign in. Without them, account features do not work." },
        { heading: "Payment cookies", body: "If the Stripe test payment form loads at checkout, Stripe may set its own cookies." },
        { heading: "Analytics and advertising", body: "The site code does not include analytics or advertising trackers." },
        { heading: "Your choice", body: "You can clear or block cookies in your browser settings. Blocking them will prevent signing in." },
      ]}
    />
  );
}

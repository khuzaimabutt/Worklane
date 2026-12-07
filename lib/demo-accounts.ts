/** Public, shared accounts that scripts/seed.ts creates so visitors can look around. */
export const DEMO_ACCOUNTS = [
  { label: "Try as a buyer", email: "buyer@worklane.test", password: "Test1234!", home: "/dashboard" },
  { label: "Try as a seller", email: "noor@worklane.test", password: "Test1234!", home: "/seller/dashboard" },
] as const;

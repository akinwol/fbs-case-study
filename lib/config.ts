/**
 * Application configuration
 * Centralized config for business settings
 */

export const appConfig = {
  // The billing service (your app)
  billingService: {
    name: "Fertility Billing Solutions",
    supportMessage: "Questions? Contact our billing department.",
  },
  // The clinic being serviced (update per clinic/deployment)
  clinic: {
    name: "Toronto Fertility Clinic",
    contactEmail: "billing@torontofertility.com",
  },
  tokens: {
    expiryMinutes: 10080, // 7 days (default for production)
    // expiryMinutes: 2, // Uncomment for testing
  },
  // Pagination settings
  pagination: {
    defaultPageSize: 10,
    jobsPageSize: 5, // Smaller for demo purposes
  },
  // Mock data settings (for development/demo)
  mockData: {
    customerCount: 2, // Number of mock customers to generate per job
  },
} as const;

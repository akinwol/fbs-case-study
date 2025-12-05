/**
 * Mock Stripe data generator for OFTTC processing
 */

import { faker } from "@faker-js/faker";

export type ServiceType =
  | "IVF Treatment"
  | "Fertility Medication"
  | "Cycle Monitoring"
  | "Egg Freezing"
  | "Consultation"
  | "Ultrasound"
  | "Lab Tests"
  | "Admin Fee"
  | "Booking Fee";

export interface LineItem {
  description: ServiceType;
  amount: number;
  isEligible: boolean;
}

export interface MockCustomer {
  id: string;
  email: string;
  name: string;
  lineItems: LineItem[];
}

const ELIGIBLE_SERVICES: ServiceType[] = [
  "IVF Treatment",
  "Fertility Medication",
  "Cycle Monitoring",
  "Egg Freezing",
  "Consultation",
  "Ultrasound",
  "Lab Tests",
];

const NON_ELIGIBLE_SERVICES: ServiceType[] = ["Admin Fee", "Booking Fee"];

/**
 * Get realistic amount for a service type
 */
export function getServiceAmount(service: ServiceType): number {
  const amounts: Record<ServiceType, [number, number]> = {
    "IVF Treatment": [8000, 15000],
    "Fertility Medication": [2000, 5000],
    "Cycle Monitoring": [500, 1500],
    "Egg Freezing": [3000, 8000],
    Consultation: [200, 500],
    Ultrasound: [150, 400],
    "Lab Tests": [300, 800],
    "Admin Fee": [50, 200],
    "Booking Fee": [25, 100],
  };

  const [min, max] = amounts[service];
  return faker.number.int({ min, max });
}

/**
 * Generate a random Stripe customer ID
 */
function generateCustomerId(): string {
  return `cus_${faker.string.alphanumeric(14)}`;
}

/**
 * Generate line items for a customer
 * 2-5 items, ~20% chance of non-eligible services
 */
function generateLineItems(): LineItem[] {
  const itemCount = faker.number.int({ min: 2, max: 5 });
  const items: LineItem[] = [];

  for (let i = 0; i < itemCount; i++) {
    // 20% chance of non-eligible service
    const isNonEligible = Math.random() < 0.2;

    let service: ServiceType;
    if (isNonEligible) {
      service = faker.helpers.arrayElement(NON_ELIGIBLE_SERVICES);
    } else {
      service = faker.helpers.arrayElement(ELIGIBLE_SERVICES);
    }

    items.push({
      description: service,
      amount: getServiceAmount(service),
      isEligible: !isNonEligible,
    });
  }

  return items;
}

/**
 * Generate a single mock customer with line items
 */
export function generateMockCustomer(): MockCustomer {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const name = `${firstName} ${lastName}`;

  return {
    id: generateCustomerId(),
    email: faker.internet.email({
      firstName,
      lastName,
      provider: "mailinator.com",
    }),
    name,
    lineItems: generateLineItems(),
  };
}

/**
 * Generate multiple mock customers
 */
export function generateMockCustomers(count: number): MockCustomer[] {
  return Array.from({ length: count }, () => generateMockCustomer());
}

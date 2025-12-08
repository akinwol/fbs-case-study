// emails/ofttc-notification.tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Link,
  Button,
  Tailwind,
} from "@react-email/components";
import * as React from "react";

interface OFTTCNotificationProps {
  patientName: string;
  taxYear: number;
  portalLink: string;
}

const defaultProps: OFTTCNotificationProps = {
  patientName: "Jane Smith",
  taxYear: 2025,
  portalLink: "https://billing.fertilityclinic.com/tax-summary/abc123",
};

export default function OFTTCNotificationEmail({
  patientName = defaultProps.patientName,
  taxYear = defaultProps.taxYear,
  portalLink = defaultProps.portalLink,
}: OFTTCNotificationProps) {
  return (
    <Html>
      <Head />
      <Preview>
        Your {taxYear.toString()} Ontario Fertility Tax Credit summary is ready
        to view
      </Preview>
      <Tailwind>
        <Body className="bg-gray-100 font-sans">
          <Container className="bg-white mx-auto max-w-[600px]">
            {/* Header */}
            <Section className="bg-blue-600 px-10 py-8 text-center">
              <Heading className="text-white text-2xl font-bold m-0">
                Your Tax Credit Summary is Ready
              </Heading>
            </Section>

            {/* Content */}
            <Section className="px-10 py-8">
              <Text className="text-gray-700 text-base leading-relaxed m-0 mb-4">
                Dear {patientName},
              </Text>

              <Text className="text-gray-700 text-base leading-relaxed m-0 mb-4">
                Your{" "}
                <strong>
                  {taxYear} Ontario Fertility Treatment Tax Credit (OFTTC)
                </strong>{" "}
                summary is now available. This summary shows your eligible
                expenses and estimated tax credit based on your payments this
                year.
              </Text>

              <Text className="text-gray-700 text-base leading-relaxed m-0 mb-6">
                To view your personalized summary and download a copy for your
                records, please click the button below:
              </Text>

              {/* CTA Button */}
              <Section className="text-center my-8">
                <Button
                  href={portalLink}
                  className="bg-blue-600 text-white font-bold py-4 px-8 rounded-lg no-underline"
                >
                  View My Tax Summary
                </Button>
              </Section>

              <Text className="text-gray-500 text-sm leading-relaxed m-0 mb-4">
                This link will expire in 30 days. You can also access your
                summary anytime by logging into your patient portal.
              </Text>
            </Section>

            {/* What is OFTTC */}
            <Section className="bg-gray-50 px-10 py-6">
              <Heading className="text-gray-700 text-base font-bold m-0 mb-3">
                What is the OFTTC?
              </Heading>
              <Text className="text-gray-600 text-sm leading-relaxed m-0 mb-2">
                The Ontario Fertility Treatment Tax Credit is a refundable tax
                credit that provides 25% back on eligible fertility expenses, up
                to $5,000 per year.
              </Text>
              <Link
                href="https://www.ontario.ca/page/ontario-fertility-treatment-tax-credit"
                className="text-blue-600 text-sm underline"
              >
                Learn more on Ontario.ca →
              </Link>
            </Section>

            {/* Security Note */}
            <Section className="px-10 py-6">
              <Text className="text-gray-500 text-xs leading-relaxed m-0">
                <strong>Security Note:</strong> For your privacy, detailed
                financial information is not included in this email. Please use
                the secure link above to view your summary.
              </Text>
            </Section>

            {/* Footer */}
            <Section className="bg-gray-100 px-10 py-5 text-center">
              <Text className="text-gray-500 text-xs m-0">
                Fertility Billing Solutions
                <br />
                Questions? Contact our billing department.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

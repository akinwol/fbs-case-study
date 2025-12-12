# Ontario Fertility Treatment Tax Credit (OFTTC) Admin Dashboard

A full-stack administrative dashboard for managing Ontario Fertility Treatment Tax Credit calculations, processing patient tax receipts, and delivering secure, time-limited access links via email.

## Overview

This application automates the calculation and distribution of OFTTC tax credits for fertility clinic patients. It processes patient billing data from Stripe, calculates eligible tax credits (25% of up to $20,000 in eligible expenses, max $5,000 credit), and delivers secure tax receipt links via email.

### Key Features

- **Job Processing System**: Batch process tax calculations for multiple patients
- **Tax Calculation Engine**: Automated OFTTC calculation with eligible expense categorization
- **Email Management**: Track and retry email delivery with status monitoring
- **Patient Portal**: Secure, time-limited access to tax receipts with PDF download
- **Security**: Cryptographically secure tokens with expiry and revocation support

## Tech Stack

- **Framework**: Next.js 15.1.6 (App Router, React Server Components)
- **Language**: TypeScript 5.2.2
- **Database**: PostgreSQL with Drizzle ORM 0.45.0
- **Styling**: Tailwind CSS 3.3.3
- **Email**: Resend API with React Email templates
- **PDF Generation**: html2canvas + jsPDF
- **UI**: Sonner (toast notifications), custom glassmorphism design

## Architecture

### Data Flow
```
Admin Creates Job → Mock Stripe Data → OFTTC Calculator → Tax Calculations
                                                                ↓
Admin Sends Emails ← Email Records Created ← Secure Tokens Generated
                            ↓
Patient Receives Email → Clicks Secure Link → Views Tax Receipt → Downloads PDF
```

### Directory Structure
```
├── app/
│   ├── actions/          # Server actions (jobs, emails, tokens)
│   ├── calculations/     # Tax calculations management page
│   ├── emails/          # Email delivery management page
│   └── tax-receipt/     # Patient-facing secure portal
├── components/          # React components (tables, buttons, filters)
├── lib/
│   ├── schema/         # Drizzle ORM database schemas
│   ├── utils/          # Utility functions
│   ├── ofttc-calculator.ts  # Core tax calculation logic
│   ├── secure-tokens.ts     # Token generation & validation
│   └── mock-stripe.ts       # Simulated Stripe customer data
├── emails/             # React Email templates
└── public/             # Static assets
```

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- PostgreSQL database
- Resend API account (for email sending)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd fbs-case-study
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
# Database (PostgreSQL)
POSTGRES_URL=postgresql://user:password@host:5432/database
POSTGRES_URL_NON_POOLING=postgresql://user:password@host:5432/database

# Email Service (Resend)
RESEND_API_KEY=re_xxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@yourdomain.com

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Run database migrations:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Database Schema

### Tables

- **jobs**: Batch processing jobs for tax calculations
- **tax_calculations**: Individual patient tax credit calculations
- **emails**: Email delivery records with status tracking
- **secure_tokens**: Time-limited access tokens for patient receipts
- **profiles**: User profiles (future use)

### Key Relationships

- `jobs` → `tax_calculations` (one-to-many)
- `tax_calculations` → `emails` (one-to-one)
- `tax_calculations` → `secure_tokens` (one-to-many)

## OFTTC Calculation Rules

The Ontario Fertility Treatment Tax Credit provides:
- **Credit Rate**: 25% of eligible expenses
- **Maximum Eligible Amount**: $20,000
- **Maximum Credit**: $5,000

### Eligible Services
- IVF (In Vitro Fertilization)
- IUI (Intrauterine Insemination)
- Fertility Medications
- Lab Tests related to fertility treatment
- Consultations with fertility specialists

### Non-Eligible Services
- General consultations
- Supplements
- Genetic testing
- Embryo storage fees

## Usage

### Creating a Job

1. Navigate to the home page
2. Click "Create New Job"
3. Select tax year
4. System generates 10 mock patient calculations

### Viewing Calculations

1. Go to "Tax Calculations" tab
2. Filter by job, customer name, or email
3. Expand rows to see detailed expense breakdown

### Sending Emails

1. Go to "Emails" tab
2. Click "Setup Emails" for a completed job
3. Click "Send Pending Emails" to deliver via Resend
4. Monitor delivery status (pending, sent, failed)
5. Retry failed emails individually

### Patient Access

Patients receive an email with a secure link that:
- Expires after a configurable time period (default: 7 days)
- Can be revoked and regenerated
- Provides read-only access to their tax receipt
- Allows PDF download for CRA filing

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema changes to database
npm run db:studio    # Open Drizzle Studio (database GUI)
```

### Key Files

- [lib/ofttc-calculator.ts](lib/ofttc-calculator.ts) - Pure tax calculation function
- [lib/secure-tokens.ts](lib/secure-tokens.ts) - Token security logic
- [app/actions/jobs.ts](app/actions/jobs.ts) - Job creation and management
- [app/actions/emails.ts](app/actions/emails.ts) - Email sending logic
- [app/actions/tokens.ts](app/actions/tokens.ts) - Token-related actions

## Security Features

- **Cryptographically Secure Tokens**: Uses `crypto.randomBytes(32)`
- **Token Expiry**: Configurable expiration (default: 7 days)
- **Token Revocation**: Old tokens invalidated when new ones are generated
- **No Authentication Bypass**: All patient data access requires valid tokens
- **HTTPS Required**: SSL enforced for database connections

## Future Enhancements

- [ ] Add unit tests (Jest/Vitest)
- [ ] Implement cursor-based pagination for scalability
- [ ] Add data access layer to decouple database from components
- [ ] Admin user authentication
- [ ] Real Stripe integration
- [ ] Email template customization
- [ ] Audit logging
- [ ] CRA submission integration

## License

Proprietary - Kola Innovations

## Case Study Context

This project was built as a case interview submission demonstrating:
- Full-stack development capabilities
- Modern React Server Components architecture
- Type-safe database operations
- Secure token-based access control
- Email automation workflows
- PDF generation
- Complex business logic implementation (tax calculations)

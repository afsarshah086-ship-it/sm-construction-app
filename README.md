# SM CONSTRUCTION — Business Management PWA

A complete, mobile-friendly Progressive Web App (PWA) for managing construction operations, client enquiries, Sq.Ft / Running Feet estimates, PDF quotations, project-wise income & expenses, labour attendance & payroll, material inventory, and site photo galleries.

## Core Modules

1. **Dashboard**: Real-time KPIs (Active Projects, Completed Projects, Total Customers, Total Income, Pending Payments, Total Expenses, Monthly Net P&L) + 6-Month Cashflow Chart + Low Stock & Enquiry alerts.
2. **Customer Management**: Client directory with linked projects, enquiry history, CRUD operations, and one-tap **WhatsApp** & **Call** actions.
3. **Construction Project Management**: Supports all 8 construction scopes (Complete house, Residential building, Slab, Balcony & gallery, Boundary wall, Staircase, Renovation/repair, 3D house design) with progress percentage tracking, milestone logs, and site photos.
4. **Estimate & Quotation Builder**: Calculate by Square Feet (`Sq.Ft`), Running Feet (`RFT`), or itemized Material & Labour BOQ (Cement, TMT Steel, Sand, Bricks, Aggregate). Export branded **PDF Quotations** and share directly on **WhatsApp**.
5. **Income & Expense Management**: Record Advance/Milestone/Final payments and Daily/Labour/Material expenses, calculate Project-wise P&L and Pending Receivables, and download **Monthly Financial PDF Reports**.
6. **Labour Management**: Worker & contractor profiles, daily attendance (Present / Half-Day / Absent), earned vs paid wage ledger, and pending wage payouts.
7. **Material Management**: Stock records, low-stock alerts, supplier contacts, purchase entries, and per-project material issuance.
8. **Photo Gallery**: Upload compressed site photos, 3D designs, and interactive **Before & After** comparison sliders.
9. **Admin Security & Public Portal**: Customers can submit project enquiries without logging in; all private business ledgers are protected behind Admin Sign In (default demo email `admin@smconstruction.in`, PIN `2026` — customizable in Settings).
10. **Bilingual Support & Android PWA**: Switch between **English** and **हिन्दी**, install directly onto Android/iOS home screens, and access local records offline.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Vercel Deployment

```bash
npm run build
```

Deploy the `dist/` output to **Vercel** (free tier) using the included `vercel.json` configuration.

## Optional Firebase Setup

Never commit private credentials or API secrets to public code. If connecting your own Firebase project later, store configuration values in environment variables (`VITE_FIREBASE_*`) and configure strict Firestore security rules so only authenticated admin UIDs can access private business collections while allowing public creation on `enquiries`.

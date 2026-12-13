# GharLink

**Your Home. Your Services. Your Choice.**

GharLink is a prototype marketplace for household and professional services in Pakistan, starting with Islamabad and Rawalpindi. It is a university project.

## The idea: competitive bidding

Instead of booking at a fixed price, a customer posts a request and several nearby professionals send their own offers.

1. Choose a service
2. Post your request, with an estimated budget or "Open to Offers"
3. Receive multiple offers
4. Compare price, rating, experience and arrival time, then hire

The app never picks a professional for the customer. Accepting one offer closes the others.

**Demo scenario:** a leaking kitchen sink in F-10, budget ₨2,000, with three offers at ₨1,300, ₨1,500 and ₨1,800.

## Features

- 16 service categories with search and filters
- Six-step request form
- Offer comparison and sorting
- Customer dashboard with booking statuses, notifications and reviews
- Provider dashboard with offers, jobs, profile and earnings
- Admin dashboard with statistics, verification applications and complaints
- Professional profile pages
- Responsive layout

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion and Lucide icons.

## Run it locally

You need [Node.js](https://nodejs.org) (LTS).

```bash
git clone https://github.com/taibaafaq-byte/GharLink.git
cd GharLink
npm install
npm run dev
```

Open http://localhost:3000.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | ayesha@demo.pk | demo123 |
| Provider | ahmed@demo.pk | demo123 |
| Admin | admin@gharlink.pk | admin123 |

The login page also has one-click buttons for each.

## Prototype limitations

- All data is seeded demo data stored in the browser's local storage. There is no backend. `lib/supabase.ts` contains only a sample schema for a future Supabase connection.
- Authentication is simulated and not secure.
- Offers on newly posted requests are generated automatically to imitate nearby professionals.
- Names, reviews, statistics and verification badges are fictional.
- Photographs are not included, so branded placeholder tiles are shown. See [public/images/README.md](public/images/README.md) for how to add them.

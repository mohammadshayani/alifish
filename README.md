# OceanFancy - Premium Seafood E-Commerce

A modern, full-stack e-commerce platform for selling premium seafood, built with Next.js 16, Supabase, and Stripe.

## 🌊 Features

### Customer Features
- **Home Page** - Hero section with featured products
- **Product Catalog** - Browse and filter products by category
- **Product Details** - View detailed product information
- **Shopping Cart** - Add/remove items with persistent storage
- **Checkout** - Secure Stripe Checkout integration
- **User Authentication** - Login/Signup with Supabase Auth

### Admin Features
- **Dashboard** - Revenue stats and order overview
- **Product Management** - Full CRUD operations
- **Order Management** - View and update order status

## 🛠 Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **Styling**: Vanilla CSS with custom design system
- **Database**: Supabase (PostgreSQL)
- **Payments**: Stripe Checkout + Webhooks
- **Deployment**: Vercel (recommended)

## 📦 Getting Started

### Prerequisites
- Node.js 18+
- Supabase account
- Stripe account

### Installation

1. **Clone and install**
```bash
npm install
```

2. **Set up environment variables**
```bash
cp env.example .env.local
```

Fill in your credentials:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret
- `NEXT_PUBLIC_BASE_URL` - Your app URL (e.g., http://localhost:3000)

3. **Set up the database**
- Go to your Supabase project dashboard
- Navigate to SQL Editor
- Copy and run the contents of `supabase/20240106000000_init_schema.sql`

4. **Create a storage bucket**
- In Supabase Dashboard → Storage
- Create a public bucket named `product-images`
- Upload product images

5. **Set up Stripe webhook**
- In Stripe Dashboard → Developers → Webhooks
- Add endpoint: `{YOUR_URL}/api/stripe/webhook`
- Select events: `checkout.session.completed`, `payment_intent.succeeded`
- Copy the signing secret to your env

6. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🚀 Deployment to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add all environment variables
4. Deploy!

Vercel will automatically detect Next.js and configure the build.

### Set Up Stripe Webhook for Production

After deploying, update your Stripe webhook endpoint to your production URL.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── admin/        # Admin API routes
│   │   ├── products/     # Product API
│   │   ├── orders/       # Orders API
│   │   └── stripe/       # Stripe checkout & webhooks
│   ├── admin/            # Admin dashboard
│   ├── auth/             # Login/Signup pages
│   ├── cart/             # Shopping cart
│   ├── checkout/         # Checkout flow
│   ├── products/         # Product listing & detail
│   ├── globals.css       # Design system
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/
│   ├── layout/           # Navbar, Footer
│   └── ui/               # Reusable UI components
└── lib/
    ├── cart-context.tsx  # Cart state management
    ├── supabase.ts       # Supabase client
    ├── supabase-admin.ts # Admin client
    ├── stripe.ts         # Stripe client
    └── types.ts          # TypeScript types
```

## 🔐 Admin Access

To make yourself an admin:
1. Create an account through the signup page
2. Run this SQL in Supabase:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
```
3. Access the admin panel at `/admin`

## 📄 License

MIT

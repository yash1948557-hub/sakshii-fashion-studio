# Sakshii Fashion Studio

**Fashion • Creativity • Handmade**

A full-stack luxury boutique e-commerce web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, secure **scrypt + HttpOnly cookie** admin authentication, real **multi-image product uploads**, **WhatsApp ordering**, **Instagram integration**, and **server-validated checkout**.

## Features

- **Luxury Boutique Storefront**: Cream, beige, espresso brown, and obsidian black palette with `Cormorant Garamond` serif headings and `DM Sans` UI typography.
- **Real Product Catalog**: Two main shopping worlds — **Fashion Collection** (7 categories) and **Handmade Creations** (7 categories) — seeded with Sakshi's real uploaded boutique photos.
- **Personal Product Image Upload**: Upload JPG, JPEG, PNG, or WEBP directly from mobile gallery or computer, preview before saving, replace, delete, and reorder cover photos.
- **Secure Admin Portal (`/admin`)**:
  - One-time **Initial Admin Setup** (pre-filled username `Sakshi Mahajan`, owner creates her own strong private password).
  - Public Admin Signup is **permanently locked** server-side after the first admin is created.
  - Private **Recovery Code** issued once during setup for Forgot Password resets.
  - All admin mutations (`/api/products`, `/api/upload`, `/api/orders`, `/api/settings`, `/api/enquiries`) enforce server-side session authentication.
- **Mobile-Friendly Admin Dashboard**: Add/edit/publish/delete products, manage stock, update order status (`Pending` → `Confirmed` → `Shipped` → `Delivered` → `Cancelled`), reply to enquiries on WhatsApp, and edit contact/WhatsApp/Instagram settings live.
- **Online Shopping**: Search, category filters, size & color selection, quantity selector, automatic INR total calculation, Wishlist, Shopping Bag drawer, and real Checkout saving orders to the database with server-side price recalculation.
- **WhatsApp & Instagram Integration**: Floating WhatsApp button on every page (`+91 8830305810`), pre-filled product order messages, and `@Sakshi_fashion2` Instagram showcase — all editable from Admin Settings.

## Running Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. Open `/admin` once to create Sakshi's private owner password and save her Recovery Code.

## Deploying to a Public HTTPS URL (Vercel / Netlify)

> **Important:** `data/store.json` and `data/uploads/` work seamlessly on a persistent server/VM. For **serverless** platforms like Vercel or Netlify (which have ephemeral filesystems), connect **Supabase Storage** for permanent cloud image storage.

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial Sakshii Fashion Studio storefront"
   git remote add origin https://github.com/<your-username>/sakshii-fashion-studio.git
   git push -u origin main
   ```

2. **Create a Supabase Project (Free Tier)**
   - Go to https://supabase.com and create a new project.
   - Open **SQL Editor** and run `supabase/schema.sql`.
   - Copy your Project URL, Anon Key, and Service Role Key from **Project Settings → API**.

3. **Deploy on Vercel (Recommended)**
   - Go to https://vercel.com/new and import your GitHub repository.
   - Add the environment variables from `.env.example`:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=product-images`
     - `FORCE_SECURE_COOKIES=true`
   - Click **Deploy**. You'll receive a live public `https://*.vercel.app` URL that works on every mobile phone and computer!

4. **Complete Initial Admin Setup**
   - Visit `https://<your-domain>/admin` once, create Sakshi's private password, and save the one-time Recovery Code securely.

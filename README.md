# 🏋️ IronForge Gym Management System

A complete, self-contained gym management web app. No backend, no build tools — just open a file.

---

## 📁 Project Structure

```
ironforge/
├── index.html          ← Main entry point (open this)
├── README.md
├── css/
│   ├── base.css        ← CSS variables & reset
│   ├── components.css  ← Nav, forms, tables, modal, badges
│   └── pages.css       ← Landing, dashboard, shop layouts
└── js/
    ├── db.js           ← localStorage database layer
    ├── auth.js         ← Register / Login / Logout
    ├── member.js       ← Member dashboard & payment logic
    ├── admin.js        ← Admin CRUD operations
    ├── shop.js         ← Supplements store & cart
    ├── ui.js           ← Page nav, modal, tab switching
    └── app.js          ← Boot & demo data seed
```

---

## 🚀 How to Run

### Option A — Direct open (simplest)
Double-click `index.html`. Works in Chrome, Firefox, Edge.

### Option B — Local server (recommended, avoids any browser quirks)

**Using Python (built into most systems):**
```bash
cd ironforge
python3 -m http.server 8080
# Open: http://localhost:8080
```

**Using Node.js (npx):**
```bash
cd ironforge
npx serve .
# Follow the URL shown in terminal
```

**Using VS Code:**
Install the "Live Server" extension → right-click `index.html` → "Open with Live Server"

---

## 🔐 Login Credentials

### Admin
| Field    | Value              |
|----------|--------------------|
| Username | `ironforge_admin`  |
| Password | `Admin@2024`       |

> Admin login link is on the Member Login page (bottom), or in the footer of the landing page.

### Demo Members (auto-seeded on first run)
| Name           | Email                | Password    | Plan   | Status |
|----------------|----------------------|-------------|--------|--------|
| Rahim Khan     | rahim@example.com    | member123   | GOLD   | Active |
| Sadia Islam    | sadia@example.com    | member123   | SILVER | Active |
| Karim Hossain  | karim@example.com    | member123   | BRONZE | Late   |

---

## ✨ Features

### Member (User) Side
- **Registration** — name, email, phone, password, plan selection
- **Login / Logout**
- **Dashboard** showing:
  - Current plan (GOLD / SILVER / BRONZE) with colour coding
  - Active / Late payment status
  - Last payment date
  - Next payment due date
  - Monthly fee
  - Member since date
  - Plan benefits
- **Supplements Shop** — 10 products, add to cart, adjust quantities, checkout

### Admin Side
- Separate login with unique credentials
- **Dashboard stats** — total members, active/late counts, revenue, plan breakdown
- **Member table** — sortable, searchable by name/email/phone
- **Edit member** — name, phone, plan, password reset
- **Record payment** — marks payment as today's date
- **Delete member** — with confirmation dialog
- **Add member** — directly from admin panel
- **Payments tab** — full payment status overview for all members

### Payment Logic
- Payment is **on time** if the member paid this month
- If paid last month, still **on time** during the 1st–5th grace period
- After 5th with no payment for current month = **Late**

---

## 💾 Data Storage

All data is stored in your browser's **localStorage** under the key `iforge_db`.

- Data **persists** across browser restarts
- Data is **per browser** (not synced between devices)
- To reset all data: open browser DevTools → Application → localStorage → delete `iforge_db`

---

## 🎨 Tech Stack

| Layer  | Technology |
|--------|-----------|
| HTML   | Semantic HTML5, no frameworks |
| CSS    | Pure CSS with custom properties |
| JS     | Vanilla ES6+, no frameworks |
| DB     | localStorage (JSON) |
| Fonts  | Google Fonts (Bebas Neue + DM Sans) |

> **No npm, no build step, no dependencies to install.** Just open and run.

---

## 🔧 Customization

### Change admin credentials
Edit `js/auth.js`, find `ADMIN_CREDENTIALS` at the top:
```js
const ADMIN_CREDENTIALS = {
  username: 'ironforge_admin',
  password: 'Admin@2024'
};
```

### Change plan prices or benefits
Edit `js/member.js`, find the `PLANS` object:
```js
const PLANS = {
  GOLD:   { fee: 3500, benefits: [...] },
  SILVER: { fee: 2200, benefits: [...] },
  BRONZE: { fee: 1200, benefits: [...] },
};
```

### Add more supplements
Edit `js/shop.js`, find the `SUPPLEMENTS` array and add entries.

### Change currency symbol
Search-replace `৳` with your desired currency symbol across all files.

---

## 📌 Notes

- This is a **frontend-only** app. For production use, replace localStorage with a real backend (Node.js, PHP, etc.) and add proper password hashing.
- Works best in **Chrome, Firefox, or Edge** (latest versions).
- Requires an internet connection **only** for Google Fonts loading. Everything else works offline.

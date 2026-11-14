#  Shayan Safwan Air International - Frontend

React 18 + Vite + Tailwind CSS + shadcn/ui admin panel for the Shayan Safwan Air International back office.
It consumes the REST API from the `shayansafwanairint/backend` project (`/api/v1`).

## 1. Prerequisites

- Node.js 18 or newer
- The backend running and seeded:

```bash
cd shayansafwanairint/backend
npm install
cp .env.example .env      # set MONGODB_URI, JWT_SECRET, CLIENT_URL=http://localhost:3000
npm run seed
npm run dev               # http://localhost:5000
```

## 2. Install the frontend

```bash
cd shayansafwanairint/frontend
npm install
cp .env.example .env
npm run dev               # http://localhost:3000
```

`.env`:

```
VITE_API_URL=http://localhost:5000/api/v1
```

## 3. Sign in

| Role       | Email                    | Password     |
|------------|--------------------------|--------------|
| Admin      | admin@shayansafwanairint.com    | Admin@123    |
| Sales      | sales@shayansafwanairint.com    | Sales@123    |
| Accountant | accounts@shayansafwanairint.com | Accounts@123 |

The sidebar and routes are filtered by role and permission, so each user only sees the
modules they may open.

## 4. Production build

```bash
npm run build
npm run preview
```

Deploy `dist/` to any static host. The app is a single-page app, so the host must serve
`index.html` for unknown paths (`vercel.json` and `nginx.conf` are included).

Docker:

```bash
docker build -t shayansafwanairint-frontend --build-arg VITE_API_URL=https://your-api/api/v1 .
docker run -p 3000:80 shayansafwanairint-frontend
```

## 5. Folder structure

```
src/
  main.jsx                  entry (providers, router, toaster)
  App.jsx                   route table (lazy loaded pages)
  index.css                 Tailwind + shadcn theme variables
  config/                   constants.js, navigation.js
  lib/utils.js              cn() helper used by shadcn
  utils/                    format.js, export.js, print.js, error.js
  services/                 axios instance + one service per API module
  context/                  AuthContext, ThemeContext
  hooks/                    useFetch, useListQuery, useDebounce
  components/
    ui/                     shadcn/ui primitives
    common/                 DataTable, Pagination, FilterBar, StatCard ...
    layout/                 AppLayout, Sidebar, Topbar
    forms/                  Ticket, Customer, Ledger, Voucher, User, FinancialYear dialogs
  pages/                    Login, Dashboard, Tickets, Customers, Ledger, Vouchers,
                            Reports, FinancialYears, Users, Settings, NotFound
```

## 6. Adding more shadcn/ui components

`components.json` is included, so the shadcn CLI works:

```bash
npx shadcn@latest add popover calendar
```

## 7. Adding a new module

1. Create `src/services/xyz.service.js` and export it from `src/services/index.js`.
2. Create `src/pages/Xyz.jsx` (copy `Customers.jsx` as a starting point; it uses `useListQuery`).
3. Add the route in `src/App.jsx` and the menu item in `src/config/navigation.js`.

## 8. Notes and limitations

- Export buttons produce CSV files and printable pages in the browser. The backend
  `pdf.service.js` and `excel.service.js` exist, but no HTTP routes use them yet, so the
  frontend does not call them.
- Deleting a ticket calls the backend, which marks it as `cancelled`. Deleting a ledger
  entry removes the entry only; it does not recalculate the customer balance. Change this in
  the backend controller if you need it.
- Creating a user calls `/auth/register` and then `/auth/users/:id` to save permissions.
  In production, restrict the register route to admins.
- The code was written to match the backend API, but has not been run against a live
  server by the author. If something fails, check the browser console and network tab first.

## 9. Troubleshooting

| Problem                          | Fix                                                                 |
|----------------------------------|---------------------------------------------------------------------|
| Network error / CORS             | Set `CLIENT_URL=http://localhost:3000` in the backend `.env`, restart |
| Redirected to /login repeatedly  | Token expired or `JWT_SECRET` changed. Sign in again                |
| 403 on a page                    | The user lacks that permission. Edit it under Users (admin)         |
| Blank page after deploy          | Host must rewrite all routes to `index.html`                        |
| `@/` import not found            | Keep `vite.config.js` alias and `jsconfig.json` as provided         |

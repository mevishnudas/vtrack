# Vtrack – Project Specification

> Platform-neutral spec derived from the existing React web app (`vtrack-frontend`). It describes the product, features, API contract, business rules, UX and design so the app can be maintained or rebuilt on any platform (web, Android, iOS, desktop).
> Items marked **(verify)** were not confirmed from the frontend code and must be checked against the backend.

---

## 1. Product summary

**Vtrack** is a personal finance assistant for one account holder. It tracks:

- the user's own daily **expenses**,
- **shared expenses** with friends (Splitwise-style),
- **credit card** bills and payments,
- **money lent to people** (one-off repayments and EMI plans),
- quick **notes**.

A **dashboard** summarizes everything on one screen. The app is mobile-first (installed as a PWA today) and dark-themed.

### Users and access
- Single login (username/email + password). One account sees only its own data.
- "People" (friends/payees) are contacts managed inside the app; they do not log in.
- Session is token-based; sessions last about 25 days on the client.

### Out of scope today
- Registration, password reset ("Forgot password?" is a placeholder), multi-user sharing, notifications, offline mode.

---

## 2. Modules and features

### 2.1 Authentication
- Login with username and password; both required, minimum 3 characters.
- On success store `{ name, token }`; redirect to Dashboard.
- On start, validate the token (`token/validate`); any `403` clears the session and returns to Login.

### 2.2 Dashboard
- Four summary cards: **Credit cards**, **Repayments**, **EMIs**, **Account summary**.
- Tapping a card navigates to its module.
- Loading state: skeletons.

### 2.3 Expenses
- List expenses for a chosen date.
- Add / edit / delete an expense: title, date, amount, category, notes.
- Create categories on the fly.
- **Overview** cards for four periods: This Year, Last Month, This Month, Today (total amount each).
- Selecting a period shows a **summary chart** for that period.
- Each period has its own color (violet, sky, amber, rose) with the selected one highlighted.

### 2.4 Splitwise (shared expenses)
- Summary: total **owed to you**, total **you owe**, net total.
- Friend list with balances and search; selecting a friend shows their transaction history.
- **Add expense**: select one or more friends, amount, remarks, **split type**:
  | Value | Label | Meaning |
  |---|---|---|
  | `equally` | Split equally | Paid by you, split equally |
  | `ows_you` | Owes you | They owe you the full amount |
  | `you_ows` | You owe | You owe them the full amount |
- **Settle up**: choose Received or Paid (`RECEIVED` / `PAID`), a friend, amount, remarks.
- Edit or delete a single transaction (amount, remarks).
- **Recent activity** feed.
- Validation: friends required, amount > 0.

### 2.5 Credit cards
- List of cards (name, last 4 digits, current bill amount).
- Card detail: info plus payment/bill history.
- Add / update / delete a bill: amount, payment date, payment status, remarks.
- **Credit usage chart**: donut of current bill per card (cards with bill > 0), total in the center.

### 2.6 Repayment (money lent to people)
- **Repayments**: list filtered by year, month, person, payment status. Add / update a repayment: payee, amount, processing fee, charges, payment date, distributed date, remarks, source (`from`/bank).
- **EMI plans**: add a plan (payee, source, amount, processing fee, EMI amount, duration, distributed date, payment date, remarks). Total is computed as `pr_fee + emi × duration`.
  - EMI list filtered by status, payee, bank.
  - **Upcoming EMIs** by month and year.
  - Mark an EMI as paid / change status with remarks.
  - EMI **schedule**: list, add, and update installments (principle, amount, payment date, status, remarks).
- **Summary**: overall summary per person, with a friend filter.

### 2.7 Settings → Users
- List people; add a person (name, phone, email). These feed Splitwise and Repayment pickers.

### 2.8 Notes
- Notes list (title + text), add, edit, delete. Opened from a dropdown in the header on every screen.

---

## 3. Navigation and information architecture

| Route | Screen |
|---|---|
| `/login` | Login (public) |
| `/` | Dashboard |
| `/splitwise` | Splitwise |
| `/expenses` | Expenses |
| `/credit-card` | Credit cards |
| `/repayment` | Repayment list |
| `/repayment/emi` | EMI |
| `/repayment/summary` | Repayment summary |
| `/settings/users` | Users |

- **Mobile**: bottom navigation – Splitwise · Expenses · **Dashboard (centered, raised round button)** · Credit Cards · Repayments. Hidden on desktop.
- **Sidebar/drawer** (all sizes): Dashboard, Splitwise, Expenses, Credit Cards, Repayment (Repayment / EMI / Summary), Settings (Users). The active item follows the current URL.
- Header on every page: title, menu button, Notes dropdown.
- Navigating between pages resets scroll to the top.
- Add/edit forms open as **modals** (bottom sheets on mobile).

---

## 4. Backend API contract

### 4.1 General rules
- **Base URL** is configuration (`VITE_BASE_URL` in the web app, ends with `/`); different per environment. Never hard-code it.
- JSON in/out (`Content-Type: application/json`).
- `Authorization: Bearer <token>` on every request except `login`.
- **Success** = HTTP `200`; payload is `{ "data": ... }` **(verify per endpoint)**.
- **403** = invalid/expired token → clear session, go to Login.
- Other statuses = failure with a JSON body; UI shows a generic "Please try again".
- Dates are sent as `yyyy-MM-dd`.
- Nearly all writes are **POST**, including deletes.

### 4.2 Endpoints

**Auth**
| Method | Path | Body |
|---|---|---|
| POST | `login` | `{ username, password }` → `{ name, token }` |
| GET | `token/validate` | – |

**Dashboard**
| Method | Path | Response |
|---|---|---|
| GET | `dashboard/summary` | `{ credit_summary, repayment_summary, emi_summary, account_summary }` |

**Expenses**
| Method | Path | Body |
|---|---|---|
| GET | `expense/category/list` | – |
| POST | `expense/category/add` | `{ name }` |
| POST | `expense/list` | `{ date }` |
| GET | `expense/overview` | – → `this_year`, `last_month`, `this_month`, `today` |
| POST | `expense/summary` | `{ period }` (`this_year`, `last_month`, `this_month`, `today`) |
| POST | `expense/add` | `{ title, date, amount, category, notes }` |
| POST | `expense/update` | `{ id, title, date, amount, category, notes }` |
| POST | `expense/delete` | `{ id }` |

**Splitwise**
| Method | Path | Body |
|---|---|---|
| GET | `users/friends/list` | – (`id`, `name`) |
| GET | `splitwise/expense/summary` | – → `{ ows_you, you_owe, total }` |
| POST | `splitwise/expense/list` | – friends with balances |
| GET | `splitwise/expense/recent` | – |
| POST | `splitwise/expense/friend/summary` | `{ friend }` |
| POST | `splitwise/expense/add` | `{ split_method, friends[], amount, remarks }` |
| POST | `splitwise/expense/settle-up` | `{ friend, amount, payment_mode, remarks }` |
| POST | `splitwise/expense/friend/transaction/update` | `{ id, amount, remarks }` |
| POST | `splitwise/expense/friend/transaction/delete` | `{ id }` |

**Credit cards**
| Method | Path | Body |
|---|---|---|
| GET | `credit-card/list` | – (`name`, `last_digit`, `amount`, …) |
| POST | `credit-card/detail` | `{ id }` → `{ card_info, payment_history }` |
| GET | `master/credit-card/payment/status` | – |
| POST | `credit-card/bill/add` | `{ id, amount, payment_date, remarks }` |
| POST | `credit-card/bill/update` | `{ id, amount, payment_date, payment_status, remarks }` |
| POST | `credit-card/bill/delete` | `{ id }` **(verify)** |

**Repayment**
| Method | Path | Body |
|---|---|---|
| GET | `users/list` | – |
| POST | `users/add` | `{ name, phone, email }` |
| GET | `master/bank/list` | – |
| GET | `master/year/list` | – |
| GET | `master/payment/status` | – |
| POST | `repayment/list` | `{ year, month, payee, payment_status }` |
| POST | `repayment/add` | `{ payee, amount, pr_fee, charges, payment_date, distributed_date, remarks, from }` |
| POST | `repayment/update` | same fields plus record id **(verify)** |
| GET | `repayment/overall/summary` | – |

**EMI**
| Method | Path | Body |
|---|---|---|
| GET | `master/emi/status` | – |
| GET | `master/emi/principle/status` | – |
| POST | `repayment/emi/add` | `{ payee, from, amount, pr_fee, emi, duration, distributed_date, payment_date, remarks }` |
| POST | `repayment/emi/list` | `{ status, payee, bank }` |
| POST | `repayment/emi/upcoming` | `{ month, year }` |
| POST | `repayment/emi/status/update` | `{ id, paid, status, remarks }` |
| POST | `repayment/emi/schedule/list` | `{ id }` |
| POST | `repayment/emi/schedule/add` | `{ id, principle, amount, payment_date, remarks, … }` **(verify)** |
| POST | `repayment/emi/schedule/update` | `{ id, status, remarks }` |

**Notes**
| Method | Path | Body |
|---|---|---|
| GET | `notes/list` | – |
| POST | `notes/add` | `{ title, note }` |
| POST | `notes/update` | `{ note_id, title, note }` |
| POST | `notes/delete` | `{ note_id }` |

> Response item field names are only partly visible in the frontend; confirm them from the backend or by calling the endpoints.

---

## 5. Business rules and conventions

- Currency is **INR (₹)**, shown with Indian grouping (`1,23,456`).
- Amounts must be positive numbers; dates are required where shown on forms.
- Splitwise balances: `ows_you` increases what a friend owes you; `you_ows` increases what you owe; settle-up `RECEIVED` / `PAID` reduces them.
- EMI total = `pr_fee + emi × duration`.
- Credit usage chart ignores cards with a bill of 0.
- Lists show skeleton loaders on first load; pull-to-refresh or a re-sync action reloads.
- A global 403 handler must exist on every client.

---

## 6. Design system

- **Theme**: dark – slate-900/800 backgrounds, white / slate-300 text.
- **Brand color**: logo orange (about `#D97700`, Tailwind `amber-600`). Used for the active nav item, primary buttons, login accents, selected states and the "This Month" card.
- **Logo**: orange lightning bolt inside a broken circle (`public/assets/images/vtrack.png`; PWA icons in `public/assets/images/pwa/`).
- Shapes: rounded cards (8–16 px), thin slate borders, soft colored gradient tints.
- **Semantic colors**: green = received/paid, red/rose = owe/unpaid, sky = neutral/equal, violet = yearly.
- **Split-type picker**: dark panel (`slate-950`) with three cards (sky / emerald / rose), selected one shows a check.
- **Login**: blurred dark card over a background photo with a dark-to-amber overlay; on phones the form fills the screen.
- Responsive rule: below the `sm` (640 px) breakpoint modals use ~92% width, stacked layouts; the bottom nav shows below `md` (768 px).

---

## 7. Current web implementation (reference)

- React 19 + TypeScript, Vite 7, React Router 7 (`basename /vtrack`), Tailwind CSS 4.
- Forms: react-hook-form + yup; selects: react-select; dates: date-fns; toasts: react-toastify.
- Charts: Highcharts (donut), Recharts (bars/summary).
- Auth: `js-cookie`, cookie `user_data` = `{ name, token }`, 25 days.
- PWA via vite-plugin-pwa; start URL `/vtrack/`.
- Request layer: `src/services/Fetch.tsx` (`openRequest` for login, `fetchRequest` with Bearer token and 403 handling).
- Pages live in `src/pages/<module>/`, shared layout (header, sidebar, bottom nav, notes) in `src/pages/layout/`, router in `src/routers/routers.tsx`.
- Config via `.env` (`VITE_APP_NAME`, `VITE_BASE_URL`, `VITE_BASE`); see `.env.example`. Do not commit real URLs or secrets.

---

## 8. Building a new client (Android, iOS, etc.)

Only the API contract (section 4), behavior (sections 2 and 5) and design (section 6) are needed. The web stack is not.

- **Android** (native): Kotlin + Jetpack Compose, Retrofit/OkHttp, Hilt, Navigation-Compose, encrypted storage for the token.
- **Cross-platform**: React Native / Expo (can reuse `Fetch.tsx` logic) or Flutter.
- **Wrapper**: Capacitor around the web app is the fastest, but the backend must allow the app origin (CORS).
- Requirements for any client: one HTTP client that adds the Bearer token and handles 403 globally; secure token storage; configurable API base URL per build; HTTPS in production; bottom navigation always visible on mobile; forms as bottom sheets or full-screen dialogs.

---

## 9. Known gaps and notes

- "Forgot password?" has no backend call.
- Settle Up friend select reads `errors.friends` instead of `errors.friend`, so a missing friend shows no error message (web bug; show it correctly in any new client).
- No pagination was seen in list calls; confirm with the backend before assuming full lists are safe.
- Mobile bottom-nav items for Splitwise, Expenses, Credit Cards and Repayments are plain navigation shortcuts.

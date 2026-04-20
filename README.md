# DataZone — E-Commerce Digital Product (Paket Data Internet)

Frontend Technical Test — React 18 + json-server + Zustand + Tailwind CSS

---

## 🚀 Cara Menjalankan Project

### Prasyarat
- Node.js v18+ (direkomendasikan v20+)
- npm v9+

### Instalasi

```bash
# Clone atau masuk ke folder project
cd clho

# Install semua dependency
npm install
```

### Menjalankan Development

Buka **dua terminal terpisah**:

**Terminal 1 — Mock Backend (json-server):**
```bash
npm run mock
# Server berjalan di http://localhost:3001
```

**Terminal 2 — Frontend Dev Server:**
```bash
npm run dev
# App berjalan di http://localhost:5173
```

**Demo credentials:**
- Email: `zidni@example.com`
- Password: `password123`

### Build Production
```bash
npm run build
npm run preview
```

---

## 📂 Struktur Project

```
src/
├── api/
│   └── axiosInstance.js      # HTTP client singleton (interceptors)
├── components/               # UI atoms — reusable across features
│   ├── Badge.jsx             # Chip kategori (Popular/Promo/Best Value)
│   ├── Button.jsx            # Button dengan 4 variant + loading state
│   ├── Navbar.jsx            # Sticky nav + Z-Wallet balance real-time
│   ├── Skeleton.jsx          # SkeletonCard + SkeletonText
│   └── Toast.jsx             # Notifikasi global (event-driven)
├── features/                 # Domain modules — vertical slice
│   ├── auth/
│   │   └── Login.jsx         # Dummy auth via json-server
│   ├── checkout/
│   │   ├── CheckoutModal.jsx # Modal pembayaran dengan Optimistic UI
│   │   └── PaymentMethodItem.jsx
│   ├── dashboard/
│   │   └── Dashboard.jsx     # Info user + saldo + quick links
│   ├── history/
│   │   └── TransactionHistory.jsx
│   └── packages/
│       ├── PackageList.jsx   # List + filter + pagination
│       └── PackageDetail.jsx # Detail + paket serupa (cross-selling)
├── hooks/
│   ├── useDebounce.js        # Delay search input (400ms)
│   └── usePagination.js      # State pagination controller
├── routes/
│   └── ProtectedRoute.jsx    # Guard: redirect ke /login jika belum auth
├── services/                 # API abstraction layer
│   ├── authService.js        # User-related API calls
│   ├── packageService.js     # Package CRUD + filter + similar
│   └── transactionService.js # POST transaksi + PATCH saldo
├── store/                    # Zustand global state
│   ├── useAuthStore.js       # User session + saldo
│   ├── useCheckoutStore.js   # Checkout flow + Optimistic UI
│   └── usePackageStore.js    # Packages + filter + pagination
└── utils/
    ├── dateFormatter.js      # formatDate, formatDateTime, formatRelative
    └── formatCurrency.js     # IDR formatter + compact mode
```

---

## 🏛️ Alasan Design Decision

### State Management: Zustand
Dipilih karena:
1. **Zero boilerplate** — tidak perlu Provider wrapper, action creators, reducers.
2. **Selector granular** — `useAuthStore(state => state.user)` hanya re-render komponen yang benar-benar butuh state tersebut.
3. **Cross-store communication** — `useCheckoutStore` bisa memanggil `useAuthStore.getState()` tanpa circular dependency.
4. **DevTools support** — bisa dihubungkan ke Redux DevTools untuk debugging.

### Folder Structure: Feature-based (Vertical Slice)
- Setiap fitur (`auth`, `checkout`, `packages`, `history`) berdiri sendiri.
- Memudahkan penambahan fitur baru tanpa menyentuh kode fitur lain.
- `components/` hanya untuk shared UI atoms yang benar-benar reusable.

### API Abstraction: Service Pattern
- Komponen **tidak pernah** memanggil `axios` secara langsung.
- Semua logic HTTP ada di `services/` → mudah di-mock untuk unit testing.
- `axiosInstance.js` sebagai singleton dengan interceptors terpusat.

### Menghindari Prop Drilling
- Zustand store diakses langsung di komponen yang membutuhkan via `useXxxStore()`.
- Tidak ada "god component" yang meneruskan banyak props ke children.
- Event global (`api:error`, `auth:logout`) untuk komunikasi lintas komponen tanpa coupling.

---

## ⚖️ Trade-off yang Dipilih

| Keputusan | Trade-off |
|---|---|
| **Dummy auth by email match** (tanpa JWT) | Mudah di-setup dengan json-server, tapi tidak aman untuk produksi. Cukup untuk scope test ini. |
| **json-server** sebagai mock backend | Tidak support complex query seperti OR filter. Workaround: filter di sisi client untuk kasus edge. |
| **Optimistic UI** pada checkout | UX lebih cepat, tapi perlu rollback logic jika server gagal. Trade-off: kompleksitas lebih tinggi di store. |
| **Global event** untuk Toast | Decoupled dari React tree, tapi harder to trace dibanding context/callback. Worth it untuk global notification. |
| **Lazy loading** hanya untuk History & Dashboard | Karena PackageList adalah halaman utama (high traffic), tidak dilazify agar First Contentful Paint lebih cepat. |

---

## ⏱️ Estimasi Waktu Pengerjaan

| Fase | Estimasi |
|---|---|
| Setup & Mock Data | 1.5 jam |
| Auth & Layout (Navbar, Login) | 2 jam |
| Core Feature (List, Filter, Detail) | 4 jam |
| Checkout & Balance Logic | 3 jam |
| Bonus (Skeleton, Optimistic UI, Protected Route) | 3 jam |
| README & Summary | 0.5 jam |
| **Total** | **~14 jam** |

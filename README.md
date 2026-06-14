# 🐉 Dragon Ball Legendary Reader  
### منصة دراغون بول الأسطورية لقراءة المانجا

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)](https://www.typescriptlang.org/)
[![Nuxt 3](https://img.shields.io/badge/Nuxt-3-00DC82)](https://nuxt.com/)
[![PocketBase](https://img.shields.io/badge/PocketBase-0.23-brightgreen)](https://pocketbase.io/)
[![Go](https://img.shields.io/badge/Go-1.21-00ADD8)](https://go.dev/)
[![PWA](https://img.shields.io/badge/PWA-Ready-purple)](https://web.dev/progressive-web-apps/)

---

## 📖 Overview | نظرة عامة

**English**  
A secure, high-performance manga reading platform built with Nuxt 3 (frontend) and PocketBase (backend). Features military-grade image encryption via XOR obfuscation, full offline support via Service Worker + IndexedDB, and a bilingual Arabic/English interface.

**العربية**  
منصة متطوّرة لقراءة مانجا دراغون بول بجودة عالية وأمان فائق. تستخدم تقنيات تشفير XOR على مستوى الصور لحماية المحتوى، مع دعم كامل للعمل دون اتصال بالإنترنت عبر Service Worker و IndexedDB، وواجهة ثنائية اللغة (عربي/إنجليزي).

---

## ✨ Features | المميزات

### Security | الأمان
- **XOR Image Encryption** — Every uploaded manga page is XOR-encrypted at the byte level before storage. Unauthorized direct image access returns scrambled noise.
- **Canvas Anti-Extraction** — `toDataURL()` and `toBlob()` are neutered in the client. Screenshotting via canvas is blocked.
- **Right-Click Protection** — Context menu disabled on canvas/managa viewer elements.

### Offline | دون اتصال
- **Service Worker Caching** — Manga pages are cached to IndexedDB automatically as you read.
- **PWA Ready** — Installable on desktop and mobile with full offline reading capability.

### Experience | تجربة المستخدم
- **RTL Layout** — Full Arabic right-to-left support.
- **View Modes** — Webtoon single-column scroll or traditional RTL page flip.
- **Progress Sync** — Reading progress saved locally and synced to cloud.
- **Bilingual Fonts** — Cairo, IBM Plex Arabic, Tajawal — optimized for Arabic typography.

---

## 🏗 Tech Stack | التقنيات المستخدمة

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Nuxt 3 + Vue 3 | SSR/SPA framework |
| **Styling** | Tailwind CSS | Utility-first design |
| **State** | Pinia | Reactive state management |
| **PWA** | vite-pwa + Workbox | Service worker & offline |
| **Storage** | localforage (IndexedDB) | Offline chapter cache |
| **Backend** | PocketBase (Go) | API server, auth, file storage |
| **Encryption** | XOR byte-level | Image protection |

---

## 🚀 Getting Started | البدء

### Prerequisites | المتطلبات

- **Node.js** >= 18
- **Go** >= 1.21
- A terminal (PowerShell, bash, zsh)

### Installation | التنصيب

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/dragonball-legendary-reader.git
cd dragonball-legendary-reader

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your PocketBase URL

# 4. Start PocketBase backend
cd ../backend
go mod tidy
go run main.go

# 5. Start the frontend dev server (in another terminal)
cd frontend
npm run dev
```

> The backend runs on `http://localhost:8090` and the frontend on `http://localhost:3000` by default.

---

## 🌐 Environment Variables | متغيرات البيئة

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NUXT_PUBLIC_API_URL` | PocketBase API base URL | `http://localhost:8090` |
| `NUXT_PUBLIC_SITE_URL` | Public site URL for PWA/SEO | `http://localhost:3000` |

### Backend (`backend/.env` — optional)

PocketBase uses CLI flags by default. See [PocketBase docs](https://pocketbase.io/docs/) for configuration options.

---

## 📁 Project Structure | هيكل المشروع

```
dragonball-legendary-reader/
├── backend/
│   ├── main.go                  # PocketBase server with XOR encryption hook
│   ├── go.mod                   # Go module definition
│   ├── go.sum                   # Go dependency lockfile
│   └── pb_migrations/           # Database schema migrations
│       └── 1700000000_collections.js
├── frontend/
│   ├── app.vue                  # Root Vue component
│   ├── nuxt.config.ts           # Nuxt configuration
│   ├── package.json             # Node dependencies
│   ├── tsconfig.json            # TypeScript config
│   ├── tailwind.config.js       # Tailwind CSS config
│   ├── .env.example             # Environment template
│   ├── assets/
│   │   └── css/
│   │       └── tailwind.css     # Tailwind entry point
│   ├── components/
│   │   ├── ContinueReading.vue  # "Continue Reading" widget
│   │   └── MangaReader.vue      # Manga page reader component
│   ├── pages/
│   │   ├── index.vue            # Home page
│   │   └── read/
│   │       └── [chapter_id].vue # Chapter reader page
│   ├── plugins/
│   │   └── security.client.ts   # Canvas anti-extraction & right-click block
│   ├── public/
│   │   ├── sw.ts                # Service Worker (offline caching)
│   │   └── transparent-wall.png # Placeholder overlay image
│   └── stores/
│       └── mangaReader.ts       # Pinia store (auth, progress)
├── .gitignore                   # Git ignore rules
└── README.md                    # This file
```

---

## 🔒 Security Architecture | بنية الأمان

```
┌─────────────┐     XOR Decrypt     ┌──────────────┐
│  PocketBase  │ ────────────────── │   Browser    │
│  (Encrypted  │   (client-side)    │  (Rendered   │
│   storage)   │                    │   on Canvas) │
└─────────────┘                    └──────────────┘
      │                                   │
      │ XOR Encrypt                       │ Anti-extraction
      │ (on upload)                       │ (toDataURL blocked)
      ▼                                   ▼
  Encrypted noise                    Secure viewing only
```

- **At Rest**: Images stored as XOR-encrypted bytes (key `0xAB`).
- **In Transit**: Encrypted bytes served via PocketBase API with standard TLS.
- **At View**: Decrypted in client memory, rendered to Canvas, extraction blocked.

---

## 🤝 Contributing | المساهمة

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

- **Bug Reports** — Open an issue with reproduction steps.
- **Feature Requests** — Discuss via issues or discussions.
- **Pull Requests** — Ensure tests pass, follow existing code style.

---

## 📄 License | الترخيص

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.  
هذا المشروع مرخص بموجب رخصة MIT.

---

## 🙏 Acknowledgments | الشكر

- [Akira Toriyama](https://en.wikipedia.org/wiki/Akira_Toriyama) for creating the Dragon Ball universe.
- [PocketBase](https://pocketbase.io/) for the incredible open-source backend.
- [Nuxt](https://nuxt.com/) team for the Vue framework.
- All contributors and readers who support this platform.

---

<p align="center">🐉 Made with ❤️ for Dragon Ball fans everywhere 🐉</p>

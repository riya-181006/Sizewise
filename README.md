# Universal Size Profile

**Measure once. Match every brand. Shop with confidence.**

Universal Size Profile lets a shopper enter their body measurements a single time and get a suggested clothing size for each supported brand, along with the reason for the suggestion.

> Mini project. Scope: **tops only**, **3 brands**, designed around Indian shoppers.

---

## The problem

- Typical customer return rate in Indian fashion e-commerce is **20–25%**, against **7.8%** across all e-commerce categories (2024).
- The same size label (e.g. "M") fits differently from brand to brand.
- Shoppers deal with guesswork, exchanges and waiting for refunds. Retailers pay for reverse shipping, repacking and lost sales.

*Sources: Unicommerce figures and CEO estimate, as reported by ClickPost. Size and fit are a major cause of returns, not the only one.*

**Goal:** fewer size-related returns. This is a hypothesis to be proven through testing.

## How it works

1. **Enter**: height, chest, waist, hips, shoulders and preferred fit.
2. **Compare**: the profile is scored against every size in a brand's chart.
3. **Recommend**: the closest size is picked and explained.

Example (illustrative data): a shopper with chest 98 cm and waist 84 cm gets **M** in Brand A and **L** in Brand B.

| Brand / size | Chest range | Waist range | Result |
|---|---|---|---|
| Brand A, M | 96–101 cm | 81–86 cm | Recommend M |
| Brand B, M | 92–97 cm | 78–83 cm | Too tight |
| Brand B, L | 98–103 cm | 84–89 cm | Recommend L |

## Features

- **One profile**: entered once, reused for all supported brands.
- **Fit preference**: slim, regular or loose changes the suggestion.
- **Why this size**: shows which measurements matched and which are borderline.
- **In-between alert**: offers both sizes when the shopper falls between them.
- **No history needed**: first-time shoppers get a result from measurements alone.
- **Privacy first**: consent checkbox, profile stored only in the user's browser, one-click delete.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) |
| Backend | Node.js + Express |
| Size charts | JSON files (one per brand) |
| Profile storage | Browser `localStorage` (no login, no database) |
| Matching | Rule-based scoring (not machine learning) |

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm

### 1. Clone the repository

```bash
git clone <repository-url>
cd universal-size-profile
```

### 2. Start the server

```bash
cd server
npm install
npm start
```

### 3. Start the client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). `vite.config.js` forwards `/api` calls to the Express server, so start the server first.

### 4. Run the tests

```bash
cd server
npm test
```

> Check `server/package.json` and `client/package.json` for the exact script names and the server port.

---

## How the matching engine works

Implemented in `server/engine/`. All weights and thresholds live in `constants.js`.

1. **Apply fit preference**: slim subtracts 2 cm from chest and waist, loose adds 2 cm, regular changes nothing.
2. **Score each size**: for every measurement, count how many cm it falls outside the size's range (0 if inside).
3. **Weight the distances**: chest 0.5, waist 0.3, shoulders 0.2. If a chart lacks a measurement, it is skipped and the total is divided by the weights actually used. The lowest total score wins.
4. **In-between rule**: if the best two scores differ by less than 0.5, both sizes are returned.
5. **No-fit rule**: if even the best score is above 5, no suitable size is returned.
6. **Status per measurement**:
   - `match`: inside the range
   - `borderline`: up to 2 cm outside
   - `tight` / `loose`: more than 2 cm outside

The weights are a starting choice and need testing.

### Input limits

| Measurement | Allowed range (cm) |
|---|---|
| Height | 120–220 |
| Chest | 60–150 |
| Waist | 50–140 |
| Hips | 60–160 |
| Shoulders | 30–60 |

---

## API

### `GET /api/brands`

Lists supported brands.

```json
[
  { "brandId": "brand-a", "brandName": "Brand A",
    "lastChecked": "2026-12-08", "isSample": true }
]
```

### `POST /api/recommend`

Request:

```json
{
  "brandId": "brand-a",
  "profile": {
    "height": 170, "chest": 98, "waist": 84,
    "hips": 100, "shoulders": 44, "fit": "regular"
  }
}
```

Response:

```json
{
  "size": "M",
  "alternative": null,
  "reasons": [
    { "measurement": "chest", "yours": 98,
      "range": [96, 101], "status": "match" }
  ]
}
```

`size` is `null` when nothing fits. Bad input returns a clear error message.

### Brand chart format

```json
{
  "brandId": "brand-a",
  "brandName": "Brand A",
  "lastChecked": "2026-12-08",
  "isSample": true,
  "sizes": [
    { "label": "M", "chest": [96, 101], "waist": [81, 86], "shoulders": [43, 45] }
  ]
}
```

**Adding a brand:** drop a new chart file into `server/data/`. The matching logic does not change.
Made-up charts are marked `"isSample": true`. For real charts, record the source and the `lastChecked` date.

---

## Project structure

```
universal-size-profile/
├── README.md
├── .gitignore
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── measure-guide.svg
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── styles/global.css
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   ├── ProfilePage.jsx
│       │   └── ResultPage.jsx
│       ├── components/
│       │   ├── profile/   (MeasurementForm, MeasurementGuide, FitPreference, ConsentBox, profile.css)
│       │   └── results/   (BrandPicker, SizeCard, ReasonTable, InBetweenAlert, results.css)
│       ├── services/api.js
│       └── utils/         (profileStorage.js, validation.js)
├── server/
│   ├── package.json
│   ├── server.js
│   ├── routes/            (brands.js, recommend.js)
│   ├── data/              (brand-a.json, brand-b.json, brand-c.json)
│   ├── utils/             (loadCharts.js, validateRequest.js)
│   ├── engine/            (matcher.js, fitPreference.js, explain.js, constants.js)
│   └── tests/             (matcher.test.js, api.test.js)
└── docs/
    ├── survey-questions.md
    ├── survey-results.md
    ├── test-cases.md
    ├── report.docx
    └── presentation.pdf
```

### Key files

| File | What it does |
|---|---|
| `App.jsx` | Switches between the three screens |
| `vite.config.js` | Sends `/api` calls to the server |
| `profileStorage.js` | Saves, reads and deletes the profile |
| `validation.js` | Checks input limits |
| `api.js` | Calls the backend |
| `matcher.js` | Scores sizes and picks the best |
| `fitPreference.js` | Applies slim / regular / loose |
| `explain.js` | Builds the "why this size" reasons |
| `constants.js` | Weights and thresholds |
| `loadCharts.js` | Reads the brand JSON files |
| `validateRequest.js` | Rejects bad API input |

---

## Team

| Member | Work area | Name |
|---|---|---|
| 1 | Measurement profile screen | Aryan |
| 2 | Recommendation screen | Procheta |
| 3 | Matching engine | Shristi |
| 4 | Backend API and brand data | Sukanya |
| 5 | Integration, testing, documentation | Sumedha |

### Team rules

- Work on your own branch and edit only your own files.
- Tell the team before changing a shared format (profile, brand chart, API).

---

## Target users and business model

| Who | Their pain | What they get | Pays? |
|---|---|---|---|
| Gen Z and Millennial shoppers | Unsure which size to order | A quick, reusable answer | No |
| Fashion marketplaces | Returns across many sellers | One sizing layer | Yes |
| D2C brands | No in-house fit engine | A plug-in recommender | Yes |

First customer to approach: a small Indian D2C clothing brand.

Possible pricing (not set, needs brand interviews): a monthly **Starter** subscription for small brands, a **per-recommendation** usage fee as traffic grows, and a custom **API integration** for marketplaces. Success is measured by return rate before and after.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Wrong measurements | Picture guides and sensible input limits |
| Outdated size charts | Each chart shows its last-checked date |
| Privacy | Consent checkbox, local-only storage, profile deletion |

## Limitations

- Tops only, 3 brands.
- Charts may be sample data (see `isSample`).
- Weights and thresholds are initial choices and still need testing.
- Claim is deliberately narrow: a testable recommender for a few brands, not "works for every brand".

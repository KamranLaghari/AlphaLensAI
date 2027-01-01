# AlphaLens AI

Evidence-grounded financial news intelligence for retail investors.

## Winning-demo MVP

- Curated real Federal Reserve event in explicit demo mode
- Structured analysis with facts, interpretations, scenarios, risks, and uncertainties
- Claim-to-source evidence explorer
- Interactive news-to-market impact graph
- Grounded Ask AlphaLens chat
- Optional Gemini generation
- Clear demo/live/provider status
- Financial education disclaimer

## Run

```bash
npm install
npm --prefix frontend install
npm --prefix backend install
npm run dev
```

Open `http://localhost:3000`.

The API runs on `http://localhost:8000`.

## Environment

Copy `.env.example` to `.env`. `DATA_MODE=demo` is the safe default. Demo mode uses clearly labeled historical/sample data. Gemini is optional; without `GEMINI_API_KEY`, the app uses the reviewed curated demo analysis.

## API

- `GET /api/health`
- `GET /api/news`
- `POST /api/analyze`
- `POST /api/chat`

## Safety

AlphaLens is for financial education, not individualized investment advice. The demo uses a historical Federal Reserve event and is explicitly labeled. Potential impacts are scenarios, not predictions or guarantees.

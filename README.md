# BaZi Reading Game 八字命理

A fun, interactive BaZi (Four Pillars of Destiny) reading game built with Next.js 16 and OpenAI GPT-5.2.

Enter your birth year, date, and time to receive personalized insights across 12 life prospects: personality, relationships, career, wealth, health, and more.

## Features

- **Wizard-style input** — step-by-step birth info collection
- **AI-powered readings** — GPT-5.2 generates your Four Pillars and 12 prospect insights
- **Revealable cards** — tap to flip and explore each prospect
- **Local history** — readings saved in your browser; export as JSON anytime
- **No account required** — fully client-side storage

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

Copy the example env file and add your OpenAI API key:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
openai_api_key=sk-...your-key-here...
```

Get your API key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to play!

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router)
- [React 19](https://react.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [OpenAI Responses API](https://platform.openai.com/docs/api-reference) with GPT-5.2

## How It Works

1. You enter your birth year, date, time, and timezone
2. The app calls `/api/bazi` which sends your info to OpenAI
3. GPT-5.2 computes your Four Pillars (年柱、月柱、日柱、时柱) and generates insights
4. Results are displayed as 12 interactive prospect cards
5. Your reading is auto-saved to localStorage for future reference

## License

MIT

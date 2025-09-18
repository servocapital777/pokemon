# Pokémon Search (Vercel)

Public search UI that proxies to your Fly model service.

## Local dev
```bash
npm i
cp .env.example .env.local
# edit .env.local if needed:
# FLY_BASE=https://pokemon-model-svc-samuc.fly.dev
npm run dev
# open http://localhost:3000
```

## Vercel
1. Import this folder as a new project.
2. Add Environment Variable:
   - `FLY_BASE` = `https://pokemon-model-svc-samuc.fly.dev`
3. Deploy.

> Make sure your Fly service allows CORS from your Vercel URL. Example:
```bash
flyctl secrets set CORS_ORIGINS="http://localhost:3000,https://YOUR-VERCEL-APP.vercel.app" -a pokemon-model-svc-samuc
flyctl restart -a pokemon-model-svc-samuc
```

# Roblox Companion

A Next.js dashboard for public Roblox username lookups and avatar headshots.

## Safety and privacy
- This version does not request, accept, store, or use Roblox passwords, `.ROBLOSECURITY` cookies, or session tokens.
- It does not query friend presence, current games, or online/offline status.
- Lookup history is stored only in the current browser's local storage. It is not synced to a database.
- Do not add Roblox session cookies or other account credentials to source code, environment variables, chat, or hosting settings.

## Run locally

1. Install Node.js (18 or newer).
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local address shown in the terminal.

The public profile lookup uses Roblox's username and avatar thumbnail endpoints. Roblox may change availability or rate limits at any time.

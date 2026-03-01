# How to Run AirLens on Windows

## Step 1 — Add your API key
Open `server/.env` and replace the placeholder:
```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
PORT=5000
```

## Step 2 — Start the backend
Open a terminal in the `server` folder and run:
```
npm install
npm run dev
```
You should see: `AirLens server running on port 5000`

## Step 3 — Start the frontend
Open a SECOND terminal in the `client` folder and run:
```
npm install
npm run dev
```
You should see: `Local: http://localhost:5173`

## Step 4 — Open the app
Go to http://localhost:5173 in your browser.

That's it! All 4 screens are live.

# Jarvis AI Assistant

Jarvis is a chat assistant that runs in the browser. You ask something and it replies using an LLM through the OpenRouter API. I made it during my AI & ML internship to learn how to connect a Node.js backend with LLMs.

Live demo: https://jarvis-ai-gtk0.onrender.com/

Note: it is hosted on Render's free plan, so the first message can take up to a minute while the server starts.

## Features

- Chat screen made with HTML, Tailwind CSS and SCSS
- Remembers the conversation (last 10 messages are sent with every new question)
- If a free model is busy or not available, OpenRouter tries the next one (`openrouter/free` is the last option)
- Limit of 10 messages per minute per user and a daily limit, so the free API quota does not run out
- Proper error messages instead of one common error
- `/health` route to check if the server is running

## Project structure

- `client/` - HTML components (header, chat, footer), styles and chat logic (`components/chat/chat.js`)
- `server/routes` - `/api/chat` route
- `server/controllers` - checks the request and sends back the reply
- `server/services/aiService.js` - calls OpenRouter with the chat history
- `server/middleware` - rate limit and error handler
- `server/config/config.js` - models and limits

Flow: browser -> `/api/chat` -> rate limit -> controller -> aiService -> OpenRouter

## How to run

1. Install packages

```bash
npm install
npm install --prefix server
npm install --prefix client
```

2. Make a `server/.env` file (see `.env.example`) and add your key

```
OPENROUTER_API_KEY=your_key_here
```

3. Start the project

```bash
npm run dev
```

4. Open http://localhost:5000

## Environment variables

- `OPENROUTER_API_KEY` - required
- `OPENROUTER_MODELS` - optional, up to 2 free models to try first (comma separated)
- `APP_URL` - optional, live site URL
- `DAILY_LIMIT` - optional, default 45

## Tech used

Node.js, Express.js, Axios, OpenRouter API, JavaScript, Tailwind CSS, SCSS, Render

## What I learned

- Free models keep changing, so the app should not depend on only one model
- Failed requests also count in the free limit, so limiting requests on my own server was important
- Showing a message while the free server starts makes the app feel less broken

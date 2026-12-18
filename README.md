# InterviewAI — Phase 5: Voice and Video Interview Experience

Phase 5 extends the Phase 4 React + Express + MongoDB application with browser-based speech recognition, spoken AI interviewer questions, optional webcam preview, and voice controls while preserving the adaptive LLM interview engine.

## What's new in Phase 5

- An OpenAI-compatible Chat Completions integration. OpenRouter is the example/default API base URL; compatible gateways can be configured with `AI_BASE_URL`.
- AI-generated opening greeting and first interview question based on category, role, experience level, difficulty, selected skills, and optional job description.
- Adaptive next questions based on the saved conversation and the most recent answer.
- Per-answer evaluation with scores and notes for Technical Knowledge, Communication, Problem Solving, Relevance, Behavioral Skills, and Answer Quality.
- Final report with overall score, category scores, strengths, weaknesses, recommendations, and learning topics.
- Report persistence in MongoDB, including the model identifier used to generate it.
- AI request rate limits and user-ownership checks on every interview/report operation.
- AI credentials are read only by the backend. No provider key is exposed to the React application.
- The interviewer can speak the current greeting and generated question using the browser Speech Synthesis API.
- Candidates can dictate answers using the browser Speech Recognition API, review/edit the resulting text, and submit it for the existing AI evaluation flow.
- The microphone language can be selected (English India, US, or UK).
- Speech controls include start/stop listening, repeat question, enable/mute interviewer voice, and visible listening/speaking states.
- Optional webcam preview remains local to the browser; camera and microphone are never uploaded as media files by this app.
- Recognized speech text is saved in the existing `transcript` field on each interview response.

## Scope and safety notes

- Voice interaction is turn-based, not a continuous full-duplex WebRTC call. Browser support for speech recognition varies; browsers without it can use the text answer fallback.
- Browser speech recognition may send audio to a browser/vendor speech service depending on the browser implementation and settings. Review the browser provider privacy terms.
- Camera preview remains optional and local to the browser; this project does not upload video or score facial expressions. The backend receives only the text answer and recognized transcript.
- AI scores are practice guidance based on text answers, not objective measures of employability or hiring predictions.
- The configured provider receives the interview context and candidate answers for question generation/evaluation. Do not send confidential information that you do not want processed by that provider.
- The project does not silently insert sample answers, scores, users, or reports. A report is generated from the saved answers in that user's interview.

## Requirements

- Node.js 20 or newer (built-in `fetch` and `AbortSignal.timeout` are used).
- npm 10 or newer.
- A running MongoDB instance or MongoDB Atlas cluster.
- An API key and model identifier from an OpenAI-compatible LLM provider.

## 1. Browser requirements

- Use a recent Chrome or Edge release for the most consistent browser Speech Recognition support. The browser-native speech recognition API is not supported consistently across all browsers (for example, Firefox may not expose it).
- Camera/microphone access requires a secure context: `http://localhost` is accepted for local development; deployed sites should use HTTPS.
- The browser may prompt for microphone or camera permissions only after the user selects the corresponding control.
- If speech recognition is unavailable or permission is denied, candidate answers can still be typed and submitted.

## 2. Install dependencies

Run in the project root (the folder containing the root `package.json`):

```powershell
npm install
```

Do not install dependencies separately in `client` and `server`; this repository uses npm workspaces. Phase 5 does not add a new runtime package; speech features use browser APIs.

## 3. Configure server environment variables

Copy the example file if you have not already created your own:

```powershell
Copy-Item server/.env.example server/.env
```

If you already have a working `server/.env` from Phase 3, **do not overwrite it**. Keep your MongoDB URI and JWT secret, then append the AI settings below.

```env
# Existing Phase 3 values — keep your configured values
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_existing_mongodb_connection_string
JWT_SECRET=your_existing_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
COOKIE_NAME=interviewai_token

# Phase 4 AI provider settings
AI_BASE_URL=https://openrouter.ai/api/v1
AI_API_KEY=your_provider_api_key
AI_MODEL=provider/model-slug
AI_SITE_URL=http://localhost:5173
AI_APP_NAME=InterviewAI
```

### OpenRouter setup example

1. Create or open an account at [OpenRouter](https://openrouter.ai/).
2. Create an API key in the OpenRouter dashboard.
3. Browse the [OpenRouter model catalogue](https://openrouter.ai/models) and select a chat model that is available to your account.
4. Copy the model's exact author/slug into `AI_MODEL`.
5. Put the API key in `AI_API_KEY` in `server/.env`.
6. Keep `AI_BASE_URL=https://openrouter.ai/api/v1`.

OpenRouter's Chat Completions endpoint is `POST https://openrouter.ai/api/v1/chat/completions`; this project calls that endpoint with a Bearer key and a `model` plus `messages` request. See the [OpenRouter API documentation](https://openrouter.ai/docs/api/api-reference/chat/send-chat-completion-request).

You can use another provider if it supports the same OpenAI-compatible Chat Completions request shape. Set `AI_BASE_URL` to that provider's API base URL and set `AI_MODEL` to a model identifier accepted by that provider.

**Never put `AI_API_KEY`, `MONGODB_URI`, or `JWT_SECRET` in `client/.env`, React source code, screenshots, or GitHub.** The frontend does not need the AI key.

## 4. Windows DNS workaround included

The server package now starts through `server/bootstrap.cjs`. It sets Node's DNS resolver to `8.8.8.8` and `8.8.4.4` before importing the Express/Mongoose app. This is included for the Windows DNS/SRV lookup issue seen during Phase 3. If your environment does not allow Google DNS, remove the bootstrap workaround and restore `nodemon src/index.js` / `node src/index.js` in `server/package.json` after resolving your DNS configuration separately.

## 5. Start the app

From the project root:

```powershell
npm run dev
```

Or start separate terminals from the root:

```powershell
npm run dev:client
npm run dev:server
```

If you are already inside `server`, run `npm run dev` (not `npm run dev:server`).

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

The health endpoint reports `database` status and `aiConfigured: true/false`. It never returns your API key.

## 6. Test the AI interview flow

1. Confirm MongoDB is connected and `aiConfigured` is `true` at `/api/health`.
2. Sign in to the application.
3. Go to **New Interview** and select category, role, level, difficulty, duration, and skills.
4. Select **Continue to room**. The backend asks the LLM for an opening greeting and first question.
5. Type an answer and select **Submit answer**. The backend evaluates it and creates an adaptive next question.
6. Continue until the question/time target is reached, or select **End interview & review**.
7. The feedback page generates and saves the final report based on the saved answers.

Question limits are currently 4 for a 10-minute session, 6 for 20 minutes, 8 for 30 minutes, and 10 for 45 minutes. The server also stops creating new questions when the selected duration is reached.

## 7. Test the voice and video experience

1. Sign in and open a new interview room.
2. Select **Enable interviewer voice**. Your browser should speak the greeting and current question.
3. Select **Repeat question** to hear it again.
4. Select **Speak answer** and grant microphone permission when prompted.
5. Speak a complete answer, then select **Stop listening**.
6. Review and edit the recognized text if needed, then submit it.
7. Confirm that AI feedback appears and a context-aware next question is generated.
8. Select **Turn camera on** to test the optional local webcam preview, then turn it off.
9. Complete the interview and confirm the feedback report is generated from saved responses.

The existing `POST /interviews/:id/answer` API accepts both `answer` and optional `transcript`. Raw audio/video streaming, server-side transcription, video recording, and emotion/facial analysis are not implemented in this phase.

## API reference

All routes are relative to `http://localhost:5000/api`. Interview and feedback routes require the authenticated HTTP-only cookie.

### Health

- `GET /health` — API, MongoDB status, and whether AI environment settings are present.

### Interviews

- `POST /interviews` — create a draft interview.
- `GET /interviews` — list the signed-in user's sessions.
- `GET /interviews/:id` — get an owned session and saved responses.
- `POST /interviews/:id/start` — start the session and generate/persist the opening question.
- `POST /interviews/:id/answer` — evaluate and save an answer, then generate the next question.
- `POST /interviews/:id/end` — mark an active session completed.

Answer request example:

```json
{
  "sequence": 1,
  "answer": "I built a student project using React and Node.js...",
  "transcript": "Optional speech-recognition transcript text"
}
```

The `sequence` must match the current server-generated question number. The server uses the question persisted on the interview; it does not trust a client-supplied question text.

### Feedback

- `POST /feedback/:interviewId/generate` — create a final report for a completed interview with saved answers. Existing reports are returned instead of duplicated.
- `GET /feedback/:interviewId` — read the report for an owned interview.

## Troubleshooting

### `AI service is not configured`

Add `AI_API_KEY` and `AI_MODEL` to `server/.env`, save the file, and restart the backend.

### Provider rejects the API key

Check that the key is active, has sufficient credits/limits, and belongs to the configured provider. Do not put quotes around the value unless the provider specifically requires them.

### Model not found or unavailable

Copy the exact model slug from the provider's model catalogue. A model name from another provider may not work.

### Rate limit or insufficient credits

Wait and retry, check the provider's usage/credit limit, or choose a model available to your account. The server also limits AI endpoints to protect the provider key and account.

### AI response could not be parsed

Try another chat model with reliable instruction-following. The server asks for JSON and validates core fields before saving. If a model frequently returns malformed JSON, use a model/provider that supports structured output or is more reliable at following JSON instructions.

### `querySrv ECONNREFUSED` on Windows

The included `bootstrap.cjs` sets Node's DNS servers before starting Mongoose. Check whether `nslookup -type=SRV _mongodb._tcp.<your-cluster-host>` resolves and whether your network permits DNS queries to the configured resolver.

### MongoDB `bad auth`

Use the MongoDB Atlas **Database Access** username/password, not your Atlas website login. URL-encode reserved characters in the password. Keep the complete connection string private.

## Build frontend

```powershell
npm run build
```

## Main frontend routes

- `/` — Landing page
- `/login` — Login
- `/register` — Registration
- `/app` — Protected dashboard
- `/app/interview/new` — Configure interview
- `/app/interview/room?id=<session-id>` — AI question and answer flow
- `/app/history` — Saved interview history
- `/app/feedback?interviewId=<session-id>` — AI feedback report
- `/app/profile` — Account profile

## Remaining roadmap

- **Phase 1–5:** project setup, frontend, backend/authentication, AI interview engine, and browser-based voice/video interview experience.
- **Phase 6:** end-to-end testing, deployment, production environment hardening, monitoring, and cost controls.


## Groq GPT-OSS configuration and timeout fix

For Groq GPT-OSS 120B, set these values in `server/.env`:

```env
AI_BASE_URL=https://api.groq.com/openai/v1
AI_API_KEY=your_groq_api_key
AI_MODEL=openai/gpt-oss-120b
AI_SITE_URL=http://localhost:5173
AI_APP_NAME=InterviewAI
```

This build moves the service's system instructions into the first user message for Groq GPT-OSS compatibility, sends `max_completion_tokens`, sets GPT-OSS `reasoning_effort` to `low`, and disables returning the reasoning field. AI-backed browser requests have a 100-second timeout and the backend provider request has a 90-second timeout. Ordinary API requests retain the normal 15-second client timeout. Never expose `AI_API_KEY` in frontend code or commit `server/.env`.

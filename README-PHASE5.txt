InterviewAI — Phase 5: Voice and Video Interview Experience

Phase 5 adds browser-based speech recognition and speech synthesis to the existing AI interview room. Candidates can hear AI-generated questions, dictate their answers, edit the transcript, and submit the text to the Phase 4 AI evaluation engine. The optional webcam preview remains local to the browser.

WHAT'S NEW
- AI interviewer spoken questions using the browser Speech Synthesis API.
- Candidate speech-to-text using the browser Speech Recognition API.
- Language selection: English (India), English (US), English (UK).
- Start/stop microphone, repeat question, enable/mute interviewer voice.
- Visible speech/listening state and permission/error messages.
- Recognized text saved in the existing InterviewResponse transcript field.
- Camera preview remains optional and local; the app does not upload raw audio/video.

IMPORTANT LIMITATIONS
- This is turn-based voice interaction, not a continuous full-duplex WebRTC call.
- Browser speech recognition support varies. Use a recent Chrome or Edge for the most consistent experience. A text-answer fallback is always available.
- The browser speech recognition provider may process audio according to its own privacy policy. The app's backend receives only answer text and recognized transcript.
- Webcam preview is local only. There is no recording, facial analysis, or emotion scoring.
- Use localhost during development or HTTPS in deployment for microphone/camera permissions.

INSTALL & RUN
1. Extract the Phase 5 ZIP.
2. From the project root, run: npm install
3. Preserve your existing Phase 4 server/.env (MongoDB URI, JWT secret, OpenRouter API key and model).
4. Run: npm run dev
5. Open: http://localhost:5173

If you are inside the server folder, run `npm run dev`. From the project root, use `npm run dev:server` for just the backend.

TEST
1. Log in and create an interview.
2. Open the interview room and click Enable interviewer voice.
3. Use Repeat question to hear it again.
4. Click Speak answer and grant microphone permission.
5. Speak an answer, click Stop listening, review/edit the transcript, then Submit answer.
6. Confirm the AI feedback and next question appear.
7. Turn the camera on/off to test the local preview.
8. Complete the interview and review the report.

No new package dependencies or environment variables are required. The existing answer API already accepts `transcript` alongside `answer`.

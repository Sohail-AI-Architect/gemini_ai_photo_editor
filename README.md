# Gemini photo editor

Edit an image with a short prompt while keeping provider credentials on the server.

[![CI](https://github.com/Sohail-AI-Architect/gemini_ai_photo_editor/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/gemini_ai_photo_editor/actions/workflows/ci.yml) ![React](https://img.shields.io/badge/React-155e75?style=flat-square) ![TypeScript](https://img.shields.io/badge/TypeScript-374151?style=flat-square) ![Gemini](https://img.shields.io/badge/Gemini-6d28d9?style=flat-square)

[Check runs](https://github.com/Sohail-AI-Architect/gemini_ai_photo_editor/actions) · [Report an issue](https://github.com/Sohail-AI-Architect/gemini_ai_photo_editor/issues)

## How it works

React sends a bounded image request to /api/edit. The Node handler validates the input, limits requests per process and returns only a generated image. Vite mounts the same handler locally.

## Run locally

Use Node.js 24 and npm.

~~~sh
git clone https://github.com/Sohail-AI-Architect/gemini_ai_photo_editor.git
cd gemini_ai_photo_editor
npm ci
cp .env.example .env
# Configure the server key locally
npm run dev
~~~

## Configuration

Use the blank [environment template](.env.example) for local settings. Keep credentials outside Git.

| Variable | Value |
| --- | --- |
| `GEMINI_API_KEY` | |

Use JPEG, PNG or WebP up to 3 MiB. Images and prompts are sent to Gemini. Deploy the Node handler alongside the frontend and restrict public access before enabling paid usage. Static hosting alone cannot process edits. Rotate any key previously built into a client bundle.

## Verify changes

~~~sh
npm run lint
GEMINI_API_KEY=offline-build-marker npm run build
npm test
~~~

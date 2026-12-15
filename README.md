# DaNie2.0 AI

A responsive German-language AI chatbot interface.

## Start

Open `index.html` in a browser. The app works immediately in **Demo-Modus** without an account or API key.

## Connect an AI model

1. Open **KI-Einstellungen**.
2. Enter an OpenAI-compatible Chat Completions endpoint.
3. Enter the model name and, if needed, an API key.
4. Select **Übernehmen**.

The app sends requests to the endpoint configured by the user. The API key is held only in page memory and is not saved to local storage.

> **Security note:** This browser-only connection is intended for private testing. Anyone using a publicly deployed page can inspect browser requests and obtain a key entered there. Never put a valuable or private API key into a public frontend. For a public production deployment, route requests through a backend/serverless function and keep the provider key in a server-side environment variable. The provider must also allow browser requests (CORS) for direct testing.

## Deploy

This is a static website. It can be hosted on GitHub Pages or any static web host:

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.
4. Wait for GitHub Pages to publish the site.

## Files

- `index.html` — complete responsive chatbot interface and demo mode.

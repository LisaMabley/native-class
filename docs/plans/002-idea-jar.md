# 002 Idea jar

Status: done

## Done when

On a real phone in Expo Go, open the **Ideas** tab. It shows three buttons and no text box.

- **Dinner picker** shows one line such as "Johnny should make chickpea curry". The dish is vegan, takes 40 minutes or less, and fits the current month.
- **Things to do as a family** shows one short idea for Minneapolis in the current month that suits a 16-year-old boy.
- **Random GD Level** shows a level name and its AREDL position, such as "Level name — #412". The position is always above 250.
- **Give me another one** shows a different idea for the same topic.
- In airplane mode, pressing a button shows an error message, not an idea.

The same check passes twice: once against the dev server, and once with a production bundle (`npx expo start --no-dev --minify`), where the app calls `https://maybelas.expo.app/api/ideas`.

Scope: one new tab, Ideas, and one API route, `/api/ideas`. No history, no favourites, no sign-in.

## Research

- What is the output-token limit called at the provider? `LLM_BASE_URL` is Groq (`https://api.groq.com/openai/v1`). Groq names it `max_completion_tokens`, and `max_tokens` is "Deprecated in favor of `max_completion_tokens`". Source: https://console.groq.com/docs/api-reference#chat-create
- Which reasoning controls apply to `openai/gpt-oss-20b`? `reasoning_effort` with `low`, `medium` or `high`, and `include_reasoning`. `reasoning_format` "is not supported" for gpt-oss. Source: https://console.groq.com/docs/reasoning
- Do reasoning tokens count against `max_completion_tokens`? The docs do not say for chat completions. This is an assumption, which step 1 proves.
- Can the model be held to a JSON shape? Yes. gpt-oss-20b supports `response_format` with `json_schema` in strict mode, which "uses constrained decoding to guarantee that the output will always match your schema exactly". Source: https://console.groq.com/docs/structured-outputs
- Rate limits: gpt-oss-20b allows 30 requests a minute and 1,000 a day on the base plan. Going over returns `429`. Source: https://console.groq.com/docs/rate-limits
- How does the native app reach an API route? A relative `fetch('/api/...')` goes to the dev server in development. In a production bundle it goes to the `origin` option of the `expo-router` config plugin. The runtime reads `origin` from `Constants.expoConfig.extra.router.origin`, so Expo Go picks it up from the manifest with no native rebuild. Sources: https://docs.expo.dev/router/web/api-routes.md, `node_modules/@expo/metro-runtime/src/location/install.native.ts`
- Is the key safe in an API route? "Server routes have access to all environment variables, not just the ones prefixed with `EXPO_PUBLIC_`", and a secret in a `+api.ts` file "is not included in the client bundle". Source: https://docs.expo.dev/router/web/api-routes.md
- Does the local CLI support the deploy commands in `AGENTS.md`? Yes. `npx expo export --help` lists `--no-ssg, --api-only`. `web.output` is already `"server"`, and `https://maybelas.expo.app/api/hello` returns 200.
- Where can a real GD level come from? AREDL has a public list at `https://api.aredl.net/v2/api/aredl/levels`. It is a JSON array with no key needed, and each entry has `name`, `position` and `status` (`MainList` or `Legacy`). It holds about 1,650 ranked levels, and the response is about 0.9 MB.

## Steps

- [x] 1. **Prove the AI call for Dinner and Family.** Add `src/app/api/ideas+api.ts`, with the topic logic in `src/features/ideas/server/`.
  - It accepts only `POST {"topic": "dinner" | "family" | "gd"}`. Any other topic, an extra field or another method gets a 400 or a 405.
  - All prompt text lives on the server. The month comes from the server clock in `America/Chicago`.
  - It calls `LLM_BASE_URL/chat/completions` with fetch, using `LLM_MODEL` and a bearer `LLM_API_KEY`. The request sets a strict `json_schema`, `max_completion_tokens` of about 300, `reasoning_effort: "low"` and `include_reasoning: false`.
  - For Dinner, the route picks the cook at random and builds "X should make Y".
  - It checks the reply: the JSON parses, the text is not empty and is at most 80 characters. Anything else is a 502.

  Evidence: against the running dev server, curl each AI topic 5 times. Every reply is short, and `finish_reason` is never `length`. A bad topic, an extra field and a GET are all rejected. Export an Android bundle and search it for the key value: there is no match.
- [x] 2. **GD level from AREDL.** For `gd`, the route reads the AREDL list, keeps `MainList` levels with a position above 250, and picks one at random. If AREDL fails, it returns a 502.
  Evidence: 10 curl requests all return positions above 250, the names match aredl.net, and the time each one takes is noted.
- [x] 3. **Ideas screen and tab.** Add `src/features/ideas/` (screen, request hook, API client) and `src/app/ideas.tsx`. Add the Ideas tab to `app-tabs.tsx` and `app-tabs.web.tsx`.
  - The screen has three buttons, an idea card, "Give me another one", a loading state, and an error with a retry button.
  - If the new idea is the same as the one on screen, the app asks once more.
  - Set the `expo-router` plugin `origin` to `https://maybelas.expo.app` in `app.json`.

  Evidence: lint and typecheck pass. The screen is checked with agent-device on the Android emulator in Expo Go, and on the phone by the user.
- [x] 4. **Deploy.** Run `npx expo export --platform web --api-only`, then `npx eas-cli@latest deploy --prod --environment production`.
  Evidence: curl against `https://maybelas.expo.app/api/ideas` works for all three topics and rejects a bad topic.
- [x] 5. **Done check.** The user runs "Done when" in Expo Go against the dev server, then again with `npx expo start --no-dev --minify`. Then set `Status: done`.

Commit after each step whose checks pass.

## Risks

- Anyone who finds the URL can use up the Groq quota. They cannot send their own prompt, and each call is capped at about 300 output tokens. v1 has no auth or rate limit. Left open.
- Reasoning tokens use up the limit, and the reply is cut off. Handled in step 1, which tunes the limit and checks `finish_reason`.
- Strict `json_schema` returns a 400 from the provider. Handled in step 1. The fallback is `json_object` mode with the same checks.
- AREDL changes its format or is down. The route checks the fields it reads, and the app shows the error. Handled in step 2.
- The key reaches the app. Handled in step 1 (bundle search) and step 4.
- A variable is missing in the production environment on EAS. Handled in step 4.
- The route cannot check "vegan, 40 minutes or less". The prompt asks for it, and the user judges it in step 5.

## Assumptions and open questions

- Assumption: about 300 `max_completion_tokens` with low reasoning is enough for one short idea. Step 1 proves it.
- Assumption: reading the 0.9 MB AREDL list on each press is fast enough. Step 2 measures it. If it is slow, the route keeps the list in memory between requests.
- Open: a rate limit or auth on the route.

## Decisions

- [GD level comes from the AREDL list, not the AI model](../decisions/2026-12-01-gd-level-from-aredl.md)
- [The route picks the cook at random](../decisions/2026-12-01-dinner-cook-random-on-server.md)
- [The ideas route accepts only a topic](../decisions/2026-12-01-ideas-route-topic-only.md)
- [The model replies in a strict JSON schema](../decisions/2026-12-01-ideas-strict-json-schema.md)
- [The app reaches API routes through the expo-router origin](../decisions/2026-12-01-api-origin-expo-router.md)
- [Limit AI ideas per household and for the whole app, per day](../decisions/2026-12-01-ideas-daily-limits.md)

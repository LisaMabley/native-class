# 003 Idea jar: images and "Learn more"

Status: in progress

## Done when

On a real phone in Expo Go, on the Ideas tab, a result shows a small image above the text when one is found. Under it are two buttons side by side: **New idea**, and **Learn more** when there is a link.

- **Dinner picker:** "Johnny should make <dish>". Learn more opens a highly rated vegan recipe for that dish, ready in 40 minutes or less. The image is the recipe page's preview photo.
- **Things to do as a family:** Learn more, when shown, opens a website about the idea: the event's own site, or a guide such as "best swimming beaches in Minneapolis". The image is that page's preview photo.
- **Random GD Level:** the image is the thumbnail of the level's AREDL verification video, and Learn more opens that video.

This passes against the dev server, then against `https://maybelas.expo.app` after the deploy. A missing image or link never shows as an error.

## Research

- Can the current model browse? Yes. Groq's built-in `browser_search` tool works with `openai/gpt-oss-20b`. It is turned on with `"tools": [{"type": "browser_search"}]` and `"tool_choice": "required"`, and it is "powered by Exa". Source: https://console.groq.com/docs/browser-search
- Is it compatible with structured outputs? No: "Browser search is not compatible with structured outputs." The route asks for JSON in plain text and checks it itself. Same source.
- Are the search results available to check against? Yes. A test call on 2026-12-01 returned `message.executed_tools[].search_results.results[]`, each with `title` and `url`. The AI's link (`https://www.allrecipes.com/recipe/34689/chickpea-curry/`) was one of them. The field is not in the docs, so step 1 checks it on every call.
- What does a browse call cost? The test call had 4,701 input tokens and 126 output tokens (50 of them reasoning). Groq's base tier allows 8K tokens a minute for gpt-oss-20b, so about one browse call a minute. Source: https://console.groq.com/docs/rate-limits
- Other browsing models: Perplexity's Sonar chat completions support "ended on September 27, 2026", and its replacement Agent API is not an OpenAI-style chat completion. It is paid, at about $0.0025 a search plus tokens. Source: https://docs.perplexity.ai/docs/agent-api/migrate-from-sonar/overview.md
- Where does the GD video come from? The AREDL level detail, `https://api.aredl.net/v2/api/aredl/levels/{id}`, has `verifications[].video_url` (for example `https://www.youtube.com/watch?v=2LAJVMiB214`) and `hide_video`. YouTube serves thumbnails at `https://i.ytimg.com/vi/<id>/hqdefault.jpg` with no key.
- Can the app show remote images and open links in Expo Go? Yes. `expo-image` and `expo-linking` are installed and "Included in Expo Go". `Linking.openURL` "attempts to open the given URL with an installed app", so YouTube links open the YouTube app when it is installed. Sources: https://docs.expo.dev/versions/v58.0.0/sdk/image/, https://docs.expo.dev/versions/v58.0.0/sdk/linking/

## Steps

- [x] 1. **Browse for Dinner.** The dinner request turns on `browser_search`, asks for `{dish, url}` as plain-text JSON, and sets `max_completion_tokens` to 500. The route checks that the JSON parses and the dish is short. It keeps the url only if it is https and matches one of that call's search results. It then fetches the page (4-second timeout, at most 500 KB, HTML only) for its `og:image` or `twitter:image`, which must be https. A link is required: if a reply has no matched link, or the call fails, the route tries once more and then returns a 502, and the app shows its error. The user decided this, because an idea is not useful without a way to learn more. The plan 002 call without search is removed.
  Evidence: 10 curl requests. Count how many have a matched link, and how many have an image. Every link opens a real recipe.
- [x] 2. **Browse for Family.** The same flow, with `{text, url}`. The `url` is required here too.
  Evidence: 10 curl requests, with the same counts. Links are about the idea.
- [x] 3. **GD video.** The route reads the picked level's details. It uses the first verification with `hide_video` false whose `video_url` has a YouTube video ID it can read. The link is the video, and the image is its thumbnail. If there is none, the route returns the level with neither.
  Evidence: 10 curl requests return video links and thumbnails that load.
- [ ] 4. **The app.** The reply gets optional `link` and `image` fields, so older app versions keep working. An `expo-image` picture appears above the text, and is hidden if it fails to load. The buttons are **New idea** and **Learn more**, and Learn more opens the link with `Linking.openURL`.
  Evidence: lint and typecheck pass. On the Android emulator in Expo Go, checked with agent-device, all three topics show their image, and Learn more opens a link. The Android bundle search from plan 002 still finds no key.
- [ ] 5. **Deploy** as in `AGENTS.md`, with `--environment production`.
  Evidence: curl against production returns links and images for all three topics. Compare how often page images are found on production and on the dev server.
- [ ] 6. **Done check.** The user runs "Done when" on the phone, against the dev server and against production. Then set `Status: done`.

Commit after each step whose checks pass.

## Risks

- Browse calls hit Groq's tokens-per-minute limit, at about one a minute. Then the request fails and the app shows its error with Try again. Handled in steps 1 and 2. If it happens often, Groq's paid tier raises the limit.
- The model writes a link it did not find. Only links that match the search results are kept, and a reply without one is retried once and then rejected. Handled in step 1.
- `executed_tools` changes shape, because it is not documented. Then no link matches, and Dinner and Family fail with an error. Handled in step 1, which checks the field on every call. The route's log says how many search results it found, so this would show up at once.
- Recipe sites block page fetches that do not come from a browser, so there is no image. The link still works. Measured in steps 1 and 5.
- A page's preview image is a logo, not a photo. This is accepted, because the image is optional. The user judges it in step 6.
- The page fetch is pointed at a private address. Only https URLs from the search results are fetched, and IP addresses and `localhost` are refused. Handled in step 1.

## Assumptions and open questions

- Assumption: browse calls take only a few seconds. Steps 1 and 2 measure it.
- Open: if one press a minute is too few, Groq's paid tier raises the limit.

## Decisions

- [Browse with Groq's built-in browser search](../decisions/2026-12-01-browse-with-groq-browser-search.md)
- [Keep an AI link only if it matches the search results](../decisions/2026-12-01-ai-links-must-match-search-results.md)
- [Open "Learn more" links with Linking.openURL](../decisions/2026-12-01-open-links-with-linking.md)
- [Dinner and Family ideas must have a link](../decisions/2026-12-01-ideas-require-a-link.md)

## Results

- Step 1, dev server, 10 requests: 10 matched recipe links, 10 images, 1.9 to 3.6 seconds each.
- Step 2, dev server, 10 requests: 10 matched links, 5 images (one is a logo), 2.1 to 4.4 seconds each.
- Step 3, 10 requests: 10 YouTube links and 10 thumbnails. Three videos were checked with YouTube's oEmbed endpoint, and all three exist.

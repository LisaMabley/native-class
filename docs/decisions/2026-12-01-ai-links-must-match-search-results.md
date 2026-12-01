# Keep an AI link only if it matches the search results

Date: 2026-12-01
Plan: [003 Idea jar: images and "Learn more"](../plans/003-idea-links-and-images.md)

## Decision

The route keeps a link from the AI only if it is https and matches, after normalization, one of the URLs in that call's `executed_tools` search results. Otherwise it drops the link and keeps the idea. Only a kept link is fetched for its preview image, and IP addresses and `localhost` are refused.

## Context

Model output must be checked before it is used. A link is the part most likely to be made up, and fetching a made-up URL from the server is a risk of its own.

## Options considered

- Trust the AI's link: a broken or made-up link would reach the phone.
- Fetch every link to check that it loads: this is slower, a page that blocks bots looks broken, and the server would fetch any URL the model writes.

## Why this option

The search results are the ground truth of what the model found, and checking against them costs nothing. Fetching only links that match keeps the page fetch to pages a search engine returned.

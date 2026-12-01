# Dinner and Family ideas must have a link

Date: 2026-12-01
Plan: [003 Idea jar: images and "Learn more"](../plans/003-idea-links-and-images.md)
Replaces: the fallback in [Browse with Groq's built-in browser search](2026-12-01-browse-with-groq-browser-search.md), and [The model replies in a strict JSON schema](2026-12-01-ideas-strict-json-schema.md), as the route no longer makes a call without search.

## Decision

For Dinner and Family, the browse prompt says the `url` is required. A reply with no link that matches the search results is retried once, and then the route returns a 502, so the app shows its error and Try again. The image stays optional.

## Context

The first test run had one dinner reply with no link, from the fallback call without search. The user said that the name of a dish or activity is not useful unless they can learn more about it.

## Options considered

- Fall back to the call without search, with no link: this was the plan. It always gives an idea, but one the user cannot act on.
- Fall back to a Google search link for the idea: this always gives a link, but not a page that the model chose and the search returned.
- Retry until a link is found: each browse call uses about 4,700 tokens of an 8,000-a-minute limit, so more than one retry would mostly hit the rate limit.

## Why this option

It is the user's call. One retry covers the occasional reply that drops the url, and stays within the rate limit most of the time.

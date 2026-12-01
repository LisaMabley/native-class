# Limit AI ideas per household and for the whole app, per day

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

Before `/api/ideas` calls the AI model, it calls the Convex mutation `ideas.take` through `ConvexHttpClient`, with the URL in `EXPO_PUBLIC_CONVEX_URL`. `ideas.take` uses `@convex-dev/rate-limiter` with two fixed windows of one day that start at midnight UTC: `ideasAll`, 300 ideas for the whole app, and `ideasPerHousehold`, 20 ideas for each household, keyed by the household's document ID. It takes from `ideasAll` first, so every call counts toward it, even one with a key that has no household. The route answers 429 when a limit is hit, 403 for an unknown household, and 503 if Convex cannot be reached. It calls the model only when the check says yes. The app sends its household key as `householdKey`, so the body is now exactly `{"topic", "householdKey"}`. This changes [The ideas route accepts only a topic](2026-12-01-ideas-route-topic-only.md). On 429 the app shows "That's all the ideas for today. Try again tomorrow!"

## Context

Each idea costs a model call. The user asked for 20 ideas a day per household and 300 a day for the whole app, checked in Convex with the rate limiter component, and for unknown household IDs to count toward the whole-app limit.

## Options considered

- Token buckets that refill through the day: a household that runs out gets one more idea about every 72 minutes, so "try again tomorrow" would not be true.
- Fixed windows with the component's default random start: each limit would reset at a different, unknown time of day.
- If Convex cannot be reached, call the model anyway: the app keeps working, but nothing caps the cost.
- Check the household first, and count only known households toward the whole-app limit: a script with made-up keys would cost nothing to the limit, which the user did not want.

## Why this option

Windows that start at midnight UTC give a clear daily count, and the message is true. Midnight UTC is 6 pm in Central time, so "tomorrow" is about right for evenings in the US. Taking the whole-app token first matches what the user asked for. The trade-off: someone with made-up keys can use up the whole-app limit and block real ideas until midnight UTC. That is accepted, because it caps the cost, and the rest of the app keeps working. The mutation returns a status rather than throwing, so tokens it takes are not rolled back. "New idea" can ask twice when the reply repeats the idea on screen, so it can take two ideas from the limit.

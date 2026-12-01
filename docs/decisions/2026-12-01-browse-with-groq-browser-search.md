# Browse with Groq's built-in browser search

Date: 2026-12-01
Plan: [003 Idea jar: images and "Learn more"](../plans/003-idea-links-and-images.md)

## Decision

Dinner and Family ideas come from the same model (`LLM_MODEL`, gpt-oss-20b on Groq) with Groq's `browser_search` tool turned on, so that the AI can give a real link. The first version fell back to the plan 002 call without search when a browse call failed. That fallback was removed by [Dinner and Family ideas must have a link](2026-12-01-ideas-require-a-link.md).

## Context

The user wants "Learn more" to open a real recipe, or a real website about the activity, with an image from that page. A model without search makes up links.

## Options considered

- Spoonacular for recipes and Unsplash or Tavily for activities: these were planned first. The user preferred to let the AI find the link. They also need two more keys, and Spoonacular's free plan allows only about 37 searches a day.
- The same model without search, with each link checked by fetching it: many links would be made up and dropped.
- Perplexity Sonar: its OpenAI-style chat completions support ended on 2026-09-27. The replacement Agent API is a different request format, and it is paid only.
- Groq `groq/compound`: decommissioned on 2026-09-21.

## Why this option

It uses the existing key and request format. A test call returned a real recipe link, plus the search results in `executed_tools`, which lets the route check the link. The cost is about 4,700 input tokens a call, which allows about one browse call a minute on Groq's base tier. Source: https://console.groq.com/docs/browser-search

# The model replies in a strict JSON schema

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)
Replaced by: [Dinner and Family ideas must have a link](2026-12-01-ideas-require-a-link.md). The route now only makes browse calls, which cannot use structured outputs, so it reads JSON from plain text and checks it.

## Decision

The chat completion request sets `response_format` to a strict `json_schema` with one string field. The route still parses the reply and checks it (it is not empty and is at most 80 characters) before it is used.

## Context

The user asked for one idea as JSON, and for the model output to be checked before it is used.

## Options considered

- `json_object` mode: it makes sure the reply is valid JSON, but not that it has the right shape. It stays as the fallback if strict mode returns 400 errors.
- Plain text: the reply may have extra words, quotes or markdown, which are harder to check.

## Why this option

Groq lists gpt-oss-20b in its strict mode table, and strict mode "uses constrained decoding to guarantee that the output will always match your schema exactly". Source: https://console.groq.com/docs/structured-outputs

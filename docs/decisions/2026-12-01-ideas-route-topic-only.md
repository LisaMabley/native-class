# The ideas route accepts only a topic

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

`POST /api/ideas` accepts exactly `{"topic": "dinner" | "family" | "gd"}` and rejects anything else. All prompt text lives on the server, including the current month. To make "Give me another one" give something new, the server adds a random hint to each prompt, such as a cuisine or a kind of activity, and the app asks once more if the reply matches the idea on screen.

## Context

The user wants no one to be able to send their own prompts through the route. "Give me another one" must still give a different idea.

## Options considered

- The app sends back the ideas it has already shown, for the model to avoid: this puts free text from the client into the prompt, which is what the user wants to prevent.
- The app sends the month: it is another client input to check, and the server clock is good enough.

## Why this option

With no free text from the client, the route cannot be used as a general AI proxy. Random hints on the server and a high temperature give variety without client input.

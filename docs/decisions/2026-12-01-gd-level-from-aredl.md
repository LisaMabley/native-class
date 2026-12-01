# GD level comes from the AREDL list, not the AI model

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

For "Random GD Level", the route reads the public AREDL list, keeps the levels with status `MainList` and a position above 250, and picks one at random. It returns the name and the position. No AI model is called for this topic.

## Context

The user wants a random Extreme Demon from https://aredl.net/, excluding the top 250. The list changes often, and the positions matter.

## Options considered

- Ask the AI model: the model does not know the live list, so it would make up names and positions.
- Pick from AREDL, and have the AI add a short line: it costs tokens on every press, and the extra line adds nothing the user asked for.

## Why this option

It is the user's call. The names and positions are real and current. AREDL serves the list at `https://api.aredl.net/v2/api/aredl/levels` with no key, and each entry has `name`, `position` and `status`.

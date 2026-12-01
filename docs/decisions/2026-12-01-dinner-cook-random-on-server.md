# The route picks the cook at random

Date: 2026-12-01
Plan: [002 Idea jar](../plans/002-idea-jar.md)

## Decision

For "Dinner picker", the route picks the cook (Lisa, Johnny or Flash) at random. The model suggests only the dish. The route then builds the sentence "X should make Y".

## Context

Each dinner idea must say who cooks.

## Options considered

- Let the model pick the cook: language models are poor at being random, and tend to pick the same name again and again.

## Why this option

It is the user's call. A server-side random pick is fair, and the model's output is smaller and easier to check.

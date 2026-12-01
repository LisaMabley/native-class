# Open "Learn more" links with Linking.openURL

Date: 2026-12-01
Plan: [003 Idea jar: images and "Learn more"](../plans/003-idea-links-and-images.md)

## Decision

"Learn more" opens its link with `Linking.openURL` from `expo-linking`.

## Context

Links go to recipe sites, event websites and YouTube videos.

## Options considered

- `WebBrowser.openBrowserAsync` from `expo-web-browser`: it keeps the user in an in-app browser, but YouTube videos play worse there than in the YouTube app.

## Why this option

`Linking.openURL` "attempts to open the given URL with an installed app", so YouTube opens in its app and web pages open in the browser. Source: https://docs.expo.dev/versions/v58.0.0/sdk/linking/

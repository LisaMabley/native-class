# "List complete" fires from the tick-off tap, not from the list's state

Date: 2026-12-01

## Decision

`useShoppingList` counts `completions`: it goes up by one when a tap on `toggle` ticks off an item and every item is then ticked off. It starts at 0 each time the app opens. The confetti plays once for each new value, and the sphere's bubble rush uses the same signal, so both happen on the same tap.

## Context

The user asked for confetti only at the moment the last item gets ticked off. It must not play when the app opens with every item already ticked off, and it must not play again until an item is unticked or added. The sphere's bubble rush had its own check, which fired whenever the list became complete.

## Options considered

- Watch the list and fire when it changes from "not all ticked" to "all ticked": this was the sphere's first approach. It also fires when you remove the last unticked item, which is not ticking it off. It also needs a ref to remember the state at launch.
- Save a "celebrated" flag with the list: this would survive restarts. But the rule ("not again until an item is unticked or added") already follows from the tap, because ticking off the last item again first needs an untick or a new item.

## Why this option

The tap is the only place that knows the user just ticked off the last item. The rule then holds by construction: at launch the count is 0, removing an item never counts, and a second celebration needs an untick or an add first. One signal keeps the confetti and the bubble rush in step.

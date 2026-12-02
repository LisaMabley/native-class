# Design brief: Home

## What the app is

Home is an app for one household. It starts as a shared shopping list and will grow into everything a household needs day to day. Today it has three parts:

- **Shopping**: one shopping list that everyone in the household shares, updated live on every device.
- **Idea jar**: buttons that answer small everyday questions, such as "what's for dinner?" or "what should we do this weekend?"
- **Settings**: sharing the household with the other people in it.

New features will arrive as new tabs, so the design has to work for three tabs now and about five later.

The app runs on iPhone, Android phones, and in a web browser, from one codebase (Expo / React Native). It follows the device's light or dark mode.

## Who uses it

A small family who live together: two adults and a teenager. They use it:

- **In a hurry, one-handed, in a shop.** Ticking things off is the most frequent action. It has to be fast and easy to hit.
- **At home on a laptop**, adding things to the list or looking for an idea for the evening.
- **Together.** One person adds milk on their phone, and it shows up on the other phones at once.

No accounts, no sign-in. Each device belongs to a household, and a household is shared with an invite code.

## The look

The owner's notes, in their words:

> It should be simple and clear, but also have a hint of something slightly quirky or whimsical. Maybe there is a single curved line, or a pop of fun color.

How to read that:

- **Simple and clear comes first.** Plenty of space, a calm base, readable type, obvious tap targets. Someone in a shop aisle should never have to hunt for anything.
- **The quirk is a hint, not a theme.** One distinctive gesture per direction, used with restraint and repeated consistently: for example a single hand-drawn curved line that runs through the layout, or one unexpected bright color used sparingly. Not mascots, not stickers everywhere, not a different joke on every screen.
- **There is already one playful moment** to build on: the progress sphere on the Shopping screen, a glass ball that fills with moving liquid as items are ticked off, and a burst of confetti when the last item is ticked. The look should feel like it belongs with that.
- **Animation and hover states are used with restraint** (see "Use animation and hover states with restraint" below).
- Today the app is grayscale plus one blue (#208AEF, from the splash screen) used for the sphere's liquid and the confetti. You do not have to keep the blue. If you change it, the sphere and confetti take the new colors.

## Platforms and layouts

For every screen, design two layouts:

1. **Phone**, portrait, about 390 × 844 pt. Account for the notch or status bar at the top and the home indicator at the bottom.
2. **Wide browser**, about 1440 × 900 px, a desktop browser window.

Design each in **light and dark mode**. For the first round (the three directions below), light mode is enough, plus one dark example per direction.

Notes for the wide layout:

- Today every screen is a single centered column, at most 800 px wide, with the tab bar above it. That works but leaves a lot of empty space. You may propose something better for wide screens, such as the Shopping sphere beside the list instead of above it. Keep it one obvious place to look.
- On the web the tab bar is a bar at the top of the page, with the name "Home" on its left. On phones it is the platform's own bottom tab bar (see Navigation).
- A browser window can also be phone-sized. The phone layout must work in a narrow browser too, with the tab bar at the top.

## Navigation

- **Phone (iOS and Android):** the system's bottom tab bar, with three tabs: **Shopping** (cart icon), **Ideas** (light bulb), **Settings** (gear). It uses the real native tab bar, so you can choose its colors and icons, but not its shape. On iOS it is the system's floating glass bar; on Android it is the Material bar.
- **Web:** a custom tab bar at the top of the page: a rounded bar with "Home" on the left and the three tabs as pill buttons on the right. On a narrow window, "Home" is hidden and the tabs are centered. This bar is fully custom, so you can design it freely.
- Shopping is the first tab and the one that opens at launch.
- No screen has sub-pages yet. Everything happens on the three tab screens. Confirmations are system alerts on phones and inline on the web.

## Screens

Use realistic content in the mockups. Example list: Oat milk, Bananas, Sourdough bread, Tofu, Spinach, Dish soap, Peanut butter, Coffee beans, with two or three ticked off.

### 1. Shopping

The shared shopping list. The screen people use most.

**What it shows, top to bottom:**

- The title "Shopping", with the number of items still to get beside it in a lighter color (for example "Shopping 5").
- The **progress sphere**: a round glass ball, about 140 pt across, centered. The liquid inside rises as items are ticked off: a thin layer when nothing is ticked, full when everything is. Two waves move across the surface and small bubbles rise through it. It has no number or label on it; it is just a picture of progress. Show it part full, for example about 40%.
- An **add row**: a text field with the placeholder "Add an item" and an "Add" button beside it.
- The **list**. Each row is a rounded card with a round checkbox on the left, the item name, and a trash icon on the right. Unticked items come first, newest at the top; ticked items move to the bottom, in gray with a line through the name. Rows slide smoothly to their new place.

**What you can do:**

- Type an item and press Add or the return key. It appears at the top at once.
- Tap a row (anywhere on the checkbox or name) to tick it off or untick it.
- Tap the trash icon to remove the item. There is no undo or confirmation.
- When you tick off the **last** item: confetti bursts from the sphere in the theme colors and falls over the whole screen, and the bubbles in the sphere rush for a moment. This happens only on that tap, not when the app opens with everything already ticked off.

**States to design:**

- A list with items, some ticked (the main mockup).
- Empty list: the sphere with a thin layer, and "Your list is empty" below the add row. This is also what a brand-new household sees.
- Everything ticked off: the full sphere, with a frame of the confetti moment.
- A long list that scrolls under the tab bar.

**Wide layout:** propose how the sphere, the add row and the list sit side by side or stacked on a big window. Rows should not stretch into very long lines.

### 2. Idea jar (Ideas tab)

Three buttons, each of which pulls one random idea out of a "jar" for the household. The ideas come from the web through an AI model, so an answer takes a few seconds.

**What it shows:**

- The title "Idea jar".
- Three large buttons, stacked:
  - **Dinner picker**: picks a vegan dinner recipe and who cooks it, for example "Sam should make Thai peanut noodles".
  - **Things to do as a family**: one seasonal activity in the family's city, in one sentence, for example "Skate at the outdoor rink in the park, then get hot chocolate."
  - **Random GD Level**: a random hard level from the video game Geometry Dash, for the teenager, for example "Bloodlust — #312".
- After a tap, a **result card** below the buttons. The button that was tapped stays highlighted.
  - **Loading**: a spinner in the card. The other buttons are dimmed and cannot be tapped.
  - **Done**: usually an image at the top of the card (16:9, a photo of the recipe or place, or a video thumbnail for a game level), then the idea in large bold centered text. The image is sometimes missing; the card must look good without it.
  - **Error**: "My mind is a blank. I could not make a thinking."
  - **Limit reached**: "That's all the ideas for today. Try again tomorrow!" (each household gets 20 ideas a day).
- Below the card, two buttons side by side:
  - **New idea** (the main button): another idea of the same kind. On error it reads **Try again**.
  - **Learn more**: opens the recipe, event or video in the browser. Shown only when the idea has a link.

**What you can do:** tap a topic, wait, read the idea, ask for a new one, or open the link.

**States to design:** before any tap (just the three buttons); loading; done with image; done without image; error; limit reached.

**Wide layout:** the buttons and the card could sit side by side, or the buttons could become a row. The image should not grow huge.

This screen is the natural home for some of the whimsy: it is literally a jar of surprises.

### 3. Settings

Sharing the household. Used rarely, mostly once when a new phone joins.

**What it shows, as two cards:**

- **Invite code**: this household's code, eight characters, in large monospaced letters split in two groups for reading aloud (for example "VRNQ AV9F"). The text can be selected and copied. Below it: "Someone in your household types this code on their phone to share your list." While the code loads, a small spinner takes its place.
- **Join a household**: a text field with the placeholder "Invite code" (capital letters) and a "Join" button.

**What you can do:**

- Read or copy the code to tell someone.
- Type someone else's code and tap Join. First the app asks to confirm: **"Join this household?"** / "Your current list will be replaced by the household's list." with Cancel and Join. On phones this is the system alert; on the web it appears inside the card.
- After joining, a message appears in the card. The possible messages:
  - "Joined. You now share this household's list."
  - "No household has that code. Check it and try again."
  - "Too many tries. Try again in 12 minutes."
  - "Could not join. Check your connection and try again."

**States to design:** default; the web confirmation inside the card; a success message; an error message.

**Wide layout:** the two cards could sit side by side.

## Things that already move

These are built and should stay. Your design sets their colors and their context:

- **Progress sphere**: liquid with two waves and bubbles, in a main color and a lighter tint. The glass is the card background color.
- **Confetti**: about 90 small paper pieces in three colors (the main color, its light tint and a gray), bursting from the sphere when the list is done.
- **List rows** slide into place when they are ticked, added or removed.
- When the device asks for reduced motion, the waves stop and the confetti does not play. Your design must not rely on motion to make sense.

### Use animation and hover states with restraint

- **Animation**: the sphere and the confetti are the app's big moments. Keep everything else quiet: short, quick transitions that show what changed, never motion just for decoration. Nothing should make someone wait, bounce for attention, or loop on its own. If you suggest a new animation, keep it small, give it a clear reason, and mark it as optional.
- **Hover states** (web only): a simple, subtle change, such as a slightly darker background or an underline, used the same way on every button, tab and row. No movement, growth, shadows or color shows on hover. Everything must work without hover, because phones and tablets have none.

## Practical limits

- **Buildable in React Native** on all three platforms. Prefer flat color, rounded shapes, simple lines and SVG-style shapes. Avoid effects that are hard to build or slow on phones, such as heavy blur, textured backgrounds behind every screen, or many layered shadows.
- **Fonts**: the system font, or at most one custom font (for example for titles). Text must respect the user's larger text settings.
- **Accessibility**: text contrast of at least 4.5:1 (3:1 for large text), in both light and dark mode. Tap targets at least 44 × 44 pt. Never use color alone to show that an item is ticked off.
- **The fun color must pass contrast too** wherever it carries text or an icon; where it does not, use it for shapes and accents only.
- **Icons**: the phone tab bar uses SF Symbols on iOS and Material Symbols on Android. Inside the screens, icons can be custom.

## What to deliver first: three directions

Do not design the whole app yet. Start with **three clearly different design directions**, so the owner can pick one.

Each direction shows the **same key screens**, so they can be compared side by side:

1. **Shopping**, with a part-ticked list and the sphere part full.
2. **Idea jar**, showing a finished dinner idea with an image and both buttons.
3. **Settings**, default state (optional for this round, if time is short).

For each direction, show every key screen as a **phone** layout and a **wide browser** layout, in light mode, plus **one dark-mode phone screen**.

With each direction, include:

- A short name and one or two sentences on the idea behind it.
- The palette: base colors, text colors, and the one accent or "fun" color, with hex values.
- Type: the font or fonts, and the sizes for title, body and small text.
- **Its quirky touch**: what it is, where it appears, and why it stays subtle. Each direction should take the whimsy a different way, for example one built on a single curved line, one on a pop of unexpected color, and one of your own choosing.
- How the sphere and the confetti look in it.

Then stop and wait for the owner's choice before going further.

## After a direction is chosen

Design the full app in that direction:

- Every screen above, in every listed state, as phone and wide browser layouts, in light and dark mode.
- The web tab bar on a wide and a narrow window, and colors and icons for the native tab bars.
- A small set of design tokens that the code can use directly: colors for light and dark (background, card, selected, text, secondary text, accent, sphere colors), spacing, corner radius and type sizes.
- The shared pieces as components: buttons (main and secondary), text field with button, list row (unticked, ticked, pressed), card, and message text.
- Optional: an app icon and a splash screen in the new style. Today they are placeholders from the starter template.

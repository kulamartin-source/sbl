# Design rules of SBL

The look follows iOS 27 and its Liquid Glass. These are the rules behind `css/app.css`, with what they come from. Checked in December 2026.

## Glass
- Glass belongs to controls that float over the page, never to content ([HIG, Materials](https://developer.apple.com/design/human-interface-guidelines/materials)). Here: tab bar, rest timer, back and settings button, section links, messages, sheets. Cards, lists, charts and the set table are solid.
- No glass on glass. A button on glass is a plain lighter fill.
- Dense enough to never read through: blur 20 px over a dark tint. [Nielsen Norman Group](https://www.nngroup.com/articles/liquid-glass/) found text over text to be the main problem of Liquid Glass, and iOS 27 itself made glass more diffuse and its edges darker.
- The edge is lit at the top left and bottom right by inset shadows. No SVG refraction, WebKit does not support it in `backdrop-filter`.
- At most four blurred layers on screen, and the blur is never animated.
- Where glass meets scrolling content, the page fades out under it (`#edge`, `body::after`). This is Apple's scroll edge effect.

## Colour
- Dark only. The app is used in a gym, and pictures and body maps are tuned for black.
- Black page, `--card` on it, `--raised` or `--field` on that. A sheet is one step lighter.
- Coral `--hot` means one thing: the main action or the current value. One filled coral button per screen, otherwise the tinted `.soft-hot`. Text on coral is dark.
- Green is a finished set, cyan is setup and grip. Neither is a decoration.
- Text has a contrast of at least 4.5:1 with what is under it, on glass also over a white picture. That is why the active tab uses a lighter coral.

## Shape and type
- System font, numbers in its rounded cut (`--round`). Page title 34 px, card title 18 to 20, text 15 to 17, nothing under 11. Headings are never all caps.
- Buttons are capsules or circles, cards have a radius of 26 px, sheets 38. What is inside has a smaller radius than what is around it.
- Every target is at least 44 px, also when it looks smaller (`.link::after`).

## Layout
- Three tabs, always with a label, never shrinking or hiding. A bar that moves makes people miss it.
- Back is a round button without text. The big title scrolls away and a small one appears in the bar.
- Sheets come from the bottom with a grabber, a pull down closes them and so does a tap outside. Long lists get a full sheet.
- Nothing important is hidden behind a menu. Actions of a set and an exercise stay in sight.

## Motion
- Short, once, and only as an answer to a touch: press, tab lens, sheet. Inside `prefers-reduced-motion: no-preference`.
- `prefers-reduced-transparency` and `prefers-contrast` get solid bars.

## Web app on iOS
- iOS 26 and 27 blur about 38 points under the status bar of an added app with the status bar `black-translucent` ([measured on real devices](https://github.com/shawnhiatt/holy-grails/pull/191)). Safari 27.3 [lists a fix](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes). So the app uses `black`, and `--clear` moves the page down on phones that added it before.
- iOS reads that setting, the name and the icon only at the moment the app is added to the Home Screen.
- `theme-color` is ignored. iOS takes the colour of the status bar from a real element at the top edge, that is `#edge`.
- `-webkit-backdrop-filter` has to be written with plain values, not variables.

## Icon
White SBL on the coral gradient, a full square without rounded corners, because iOS cuts them itself. The letters stay inside the middle 70 %, Android crops the rest.

## Other sources
- Apple: [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass), [Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/), HIG on [tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars), [toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars), [scroll views](https://developer.apple.com/design/human-interface-guidelines/scroll-views), [buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [sheets](https://developer.apple.com/design/human-interface-guidelines/sheets), [typography](https://developer.apple.com/design/human-interface-guidelines/typography), [colour](https://developer.apple.com/design/human-interface-guidelines/color)
- What changed in iOS 27: [liquidglassdesign.com](https://liquidglassdesign.com/blog/ios-27-liquid-glass-changes), [MacRumors](https://www.macrumors.com/how-to/ios-27-tone-down-liquid-glass-transparency/)
- Another gym app that did the same: [Hevy, July 2026](https://www.hevyapp.com/community-updates/july-26/)

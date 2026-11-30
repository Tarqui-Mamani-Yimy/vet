---
version: 1
slug: "resources-js-pages-auth-login-tsx"
primary_target: "resources/js/Pages/Auth/Login.tsx"
related_targets: []
---

# Login (resources/js/Pages/Auth/Login.tsx)

Mode: Operate. Audience: clinic staff (admin, vet, receptionist) signing in at a desk PC, several times a day. Task: sign in fast with username + password; recover password; understand any refusal (wrong credentials, deactivated account, throttled). Constraints: Spanish copy, existing tokens (teal primary, Plus Jakarta Sans, Material Symbols), no claims or data before auth beyond clinic name and date. Must keep: username/password/remember fields, /login POST, link to /password/forgot, FlashToast.

## Direction contract

THESIS: The login is a desk with two halves: a brand panel that tells you where you are and what day it is, and a form that does nothing but let you in. Refuses the centered floating card on an empty ground.

OWN-WORLD: Primary #005c55 field owns the left 40% edge to edge; on it, on-primary-container #a3faef for kicker and chips, tertiary-on #c5f3ea for body. Right side surface #f9f9ff with white 52px inputs, 1.5px outline-variant border, 12px radius, teal focus ring.

STORY: Staff see VetCare OS, the clinic name and today's date, type username and password, press Enter, and are in. On refusal, the reason reads in one line above the button.

FIRST VIEWPORT: Desktop 1440×900: teal panel 40% width, full height; brand top-left, clinic kicker + 56px two-line date mid, role chips bottom. Form 440px centered in the right column: 32px title, two fields, remember + forgot row, full-width primary button. Mobile: panel collapses to a compact teal header with brand and date; form below.

FORM: Escritorio dividido, position 3 on the ordered list; seed:c9111501d0949fb8

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

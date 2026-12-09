# Font licences

This package holds licensed font files. It is for WizCommerce's own products only, and it must
stay private: never publish it to the public npm registry, never host its files or a Storybook
built with them anywhere public, and never copy them into another organisation's project.

| Typeface       | Files                                         | Licence                      | Licence text                                                                               |
| -------------- | --------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| Recife Text    | `RecifeTextWeb-Book`, `-Regular`, `-Medium`   | Luzi Type Web Licence (paid) | [licenses/RecifeText-LuziType-WebLicence.pdf](licenses/RecifeText-LuziType-WebLicence.pdf) |
| General Sans   | `GeneralSans-Regular`, `-Medium`, `-Semibold` | ITF Free Font License 2.0    | [licenses/GeneralSans-FFL.txt](licenses/GeneralSans-FFL.txt)                               |
| JetBrains Mono | `JetBrainsMono-Regular`, `-Medium`            | SIL Open Font License 1.1    | [licenses/JetBrainsMono-OFL.txt](licenses/JetBrainsMono-OFL.txt)                           |

## Recife Text (Luzi Type)

- **Licence holder:** Oritur Technologies Inc.
- **Order:** Luzi Type order 75090, 8 January 2026. The purchase receipt is kept outside this
  repository.
- **Bought:** Book, Regular and Medium, each with a Desktop Licence (up to 3 computers) and a Web
  Licence (up to 20k monthly page views). No App Licence and no other weights.
- **Files:** the web fonts exactly as Luzi Type delivered them.

What the Web Licence allows and rules out:

- **Page views are capped.** Every page view on every WizCommerce domain and subdomain that
  loads Recife counts towards one combined limit of 20,000 a month. Check a product's traffic
  before it adopts this package, and buy a licence upgrade from Luzi Type first if it would go
  over.
- **WizCommerce's own domains only.** Recife may not load on a third party's domain, including
  a customer's own domain. A product served on customer domains must not import `fonts.css`
  there.
- **Self-hosted only.** The files are served from servers WizCommerce administers (the app's
  own origin). Private development environments, such as local Storybook, a private repository
  and private CI, are allowed.
- **No changes.** The files may not be converted, subset, edited or opened in font tools.
- **Not for computers or apps.** These web files may not be installed on a computer or embedded
  in a mobile or desktop app. Designers use the desktop files from the same order (3 computers
  in total). A React Native app needs its own Luzi Type App Licence, one per app.
- **Generated documents:** if a product generates PDFs or images with Recife, that needs an
  additional Desktop Licence (the website counts as 3 computers).

## General Sans (Indian Type Foundry, via Fontshare)

Free to use, self-host and embed in WizCommerce's own websites and apps, and to share inside the
company. Not allowed:

- modifying, converting or subsetting the files;
- giving the files to anyone outside WizCommerce, including agencies and contractors (they
  download their own copy from Fontshare);
- offering General Sans as a font that customers or other third parties pick for their own
  content, for example in a storefront or template editor.

## JetBrains Mono

Open source under the SIL Open Font License 1.1. The licence text has to stay with the files.

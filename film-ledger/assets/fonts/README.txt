Download these TTF files from Google Fonts and drop them into this folder:

From https://fonts.google.com/specimen/Fraunces :
  - Fraunces-Regular.ttf
  - Fraunces-Italic.ttf
  - Fraunces-SemiBold.ttf
  - Fraunces-Bold.ttf

From https://fonts.google.com/specimen/JetBrains+Mono :
  - JetBrainsMono-Regular.ttf
  - JetBrainsMono-Medium.ttf

Until these are present, the `require()` calls in App.js will fail at bundle
time. The app cannot run without these files.

If you want to test without downloading fonts, edit App.js and remove the
Font.loadAsync block — the app will use system fonts (less pretty, but
functional).

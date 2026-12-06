// Email type rules, matching the site: thick Marcellus for anything title-ish, Apple system font for everything smaller.
// (-webkit-text-stroke gives the heavy Marcellus in Apple Mail / iOS; other apps show regular Marcellus or Georgia.)
export const SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif";
export const TITLE_FONT = "'Marcellus', Georgia, 'Times New Roman', serif";
export const TITLE = `font-family:${TITLE_FONT};font-weight:400;-webkit-text-stroke:.025em currentColor;letter-spacing:.01em;`;
export const FONT_LINKS =
  `<link href="https://fonts.googleapis.com/css2?family=Marcellus&display=swap" rel="stylesheet">` +
  `<style>@import url('https://fonts.googleapis.com/css2?family=Marcellus&display=swap');</style>`;

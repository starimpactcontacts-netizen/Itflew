// The affiliate playbook, shared by the dashboard page and the welcome email.
export const PLAYBOOK: [string, string][] = [
  ["Find the videos", "Search TikTok, Instagram Reels and YouTube Shorts for “telekinesis”, “levitation”, “floating can” or “real magic”. Pick videos with thousands of comments where people are asking how it's done or arguing about whether it's real."],
  ["Reply to people asking how", "Answer the commenters who are asking how it works: tell them you know how it's done and to message you for the tutorial. Reply to real questions, a few at a time, in your own words. Pasting the same reply everywhere gets flagged as spam and can limit your account."],
  ["Explain it in the DMs", "When they message you, tell them the truth: it's done with a Fly Thread, a gimmick reel with an invisible thread that anyone can use after a few minutes of practice. Point them to the tutorial video on the product page so they can see how easy it is."],
  ["Send your link", "Share your link. It gives them free shipping, and you earn 20% of everything they order within 30 days."],
];

export const COMMENT_TEMPLATE = "It's not real telekinesis 👀 I know exactly how it's done. DM me and I'll send you the tutorial";

export const dmTemplate = (link: string) =>
  `Hey! It's a trick called Fly Thread, a small reel with an invisible thread. Anyone can do it after a few minutes of practice. Here's the tutorial and where to get one with free shipping: ${link} (that's my affiliate link, so I earn a small commission if you order)`;

export const CREATOR_TIP = "Creators: film yourself doing the trick, put your link in your bio, and say “link in bio for free shipping”. Reaction and prank videos work well.";

export const RULES: string[] = [
  "Always say you earn from your link, for example “affiliate link” or #ad. The law in the US, UK and EU requires it.",
  "Be honest that it's a trick done with Fly Thread. Never claim it's real magic or real telekinesis to make a sale.",
  "Don't pretend to be It Flew! or our support team, and don't promise anything we don't offer.",
  "No spam: no copy-paste floods, fake accounts, fake reviews or buying ads on the It Flew! name.",
];

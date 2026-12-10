// The partner playbook, shared by the dashboard page and the welcome email.
export const PLAYBOOK: [string, string][] = [
  ["Find the videos", "Search TikTok, Instagram Reels and YouTube Shorts for “telekinesis”, “levitation”, “floating can” or “real magic”. Pick videos with thousands of comments where people are asking how it's done or arguing about whether it's real."],
  ["Reply to people asking how", "Answer the commenters who are asking how it works: tell them you know how it's done and to message you for the tutorial. Reply to real questions, a few at a time, in your own words. Pasting the same reply everywhere gets flagged as spam and can limit your account."],
  ["Explain it in the DMs", "When they message you, tell them the truth: the can trick is done with Fly Thread Pro, a small rig with a motorised reel that anyone can use after a few minutes of practice. For rings, cards and bills it's Fly Thread Mini. Point them to the tutorial video on itflew.com so they can see how easy it is."],
  ["Give them your code", "Tell them to enter your code at checkout. It gives them free shipping, and you earn 20% of what they order."],
];

export const COMMENT_TEMPLATE = "It's not real telekinesis 👀 I know exactly how it's done. DM me and I'll send you the tutorial";

export const dmTemplate = (code: string) =>
  `Hey! It's a trick called Fly Thread Pro, a small rig with a motorised reel that pulls the can up. Anyone can do it after a few minutes of practice. The tutorial is on itflew.com, and if you get one, use my code ${code} at checkout for free shipping (I'm an It Flew! partner, so I earn a commission if you order)`;

export const creatorTip = (code: string) => `Creators: film yourself doing the trick and put “itflew.com/${code.toLowerCase()} for free shipping” in your bio. Reaction and prank videos work well.`;

export const RULES: string[] = [
  "Always say you're a paid partner when you share your code, for example “I'm an It Flew! partner” or #ad. The law in the US, UK and EU requires it.",
  "Be honest that it's a trick done with an It Flew! product. Never claim it's real magic or real telekinesis to make a sale.",
  "Don't pretend to be It Flew! or our support team, and don't promise anything we don't offer.",
  "No spam: no copy-paste floods, fake accounts, fake reviews or buying ads on the It Flew! name.",
];

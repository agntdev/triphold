import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { registerMainMenuItem } from "../toolkit/index.js";
import { beginSearch } from "../holiday-flow.js";

// SCAFFOLD — generated from the bot blueprint BEFORE the agent runs.
// Keep a LIVE registration (.command / .callbackQuery / …) so this feature is
// never an empty stub. Replace the reply body with real logic + copy; if you
// change the user-facing text, update tests/specs to match EXACTLY.
// Do NOT rewrite src/bot.ts — buildBot() already auto-loads this module.
// Menu: wire this into /start via registerMainMenuItem({ label: "Hotels", data: "catalog:hotels" }) if the toolkit exposes it.

registerMainMenuItem({ label: "🏨 Hotels", data: "catalog:hotels", order: 20 });
const composer = new Composer<Ctx>();

composer.callbackQuery("catalog:hotels", async (ctx) => {
  await ctx.answerCallbackQuery();
  await beginSearch(ctx, "hotel");
});

export default composer;

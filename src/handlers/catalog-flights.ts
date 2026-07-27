import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { registerMainMenuItem } from "../toolkit/index.js";
import { beginSearch } from "../holiday-flow.js";

// SCAFFOLD — generated from the bot blueprint BEFORE the agent runs.
// Keep a LIVE registration (.command / .callbackQuery / …) so this feature is
// never an empty stub. Replace the reply body with real logic + copy; if you
// change the user-facing text, update tests/specs to match EXACTLY.
// Do NOT rewrite src/bot.ts — buildBot() already auto-loads this module.
// Menu: wire this into /start via registerMainMenuItem({ label: "Flights", data: "catalog:flights" }) if the toolkit exposes it.

registerMainMenuItem({ label: "✈️ Flights", data: "catalog:flights", order: 10 });
const composer = new Composer<Ctx>();

composer.callbackQuery("catalog:flights", async (ctx) => {
  await ctx.answerCallbackQuery();
  await beginSearch(ctx, "flight");
});

export default composer;

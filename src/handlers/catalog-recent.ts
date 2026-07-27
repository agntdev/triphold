import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { recentSearches } from "../holiday-store.js";
import { inlineButton, inlineKeyboard, registerMainMenuItem } from "../toolkit/index.js";

// SCAFFOLD — generated from the bot blueprint BEFORE the agent runs.
// Keep a LIVE registration (.command / .callbackQuery / …) so this feature is
// never an empty stub. Replace the reply body with real logic + copy; if you
// change the user-facing text, update tests/specs to match EXACTLY.
// Do NOT rewrite src/bot.ts — buildBot() already auto-loads this module.
// Menu: wire this into /start via registerMainMenuItem({ label: "Recent Searches", data: "catalog:recent" }) if the toolkit exposes it.

registerMainMenuItem({ label: "🕘 Recent searches", data: "catalog:recent", order: 40 });
const composer = new Composer<Ctx>();

composer.callbackQuery("catalog:recent", async (ctx) => {
  await ctx.answerCallbackQuery();
  const searches = ctx.chat ? await recentSearches(ctx, ctx.chat.id) : undefined;
  const content = searches && searches.length > 0
    ? `Here are your recent searches:\n${searches.slice(0, 5).map((s) => `• ${s.kind}: ${s.summary}`).join("\n")}`
    : "No searches yet — tap Flights, Hotels, or Experiences to start planning.";
  await ctx.editMessageText(content, { reply_markup: inlineKeyboard([[inlineButton("Back to menu", "menu:main")]]) });
});

export default composer;

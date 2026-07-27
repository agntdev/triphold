import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { inlineButton, inlineKeyboard } from "../toolkit/index.js";

const composer = new Composer<Ctx>();

// A hold only follows a selected provider offer. The current blueprint supplies
// no provider endpoint or payment contract, so this guard prevents a misleading
// reservation from being created against a fabricated option.
composer.callbackQuery("hold:place", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.editMessageText("Choose a live option before placing a hold.\nTry your search again when partner availability is back.", { reply_markup: inlineKeyboard([[inlineButton("Back to menu", "menu:main")]]) });
});

composer.callbackQuery("hold:extend", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.editMessageText("That hold can’t be extended after its expiry.\nChoose a new live option to make another hold.", { reply_markup: inlineKeyboard([[inlineButton("Back to menu", "menu:main")]]) });
});

composer.callbackQuery("hold:expiry", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.editMessageText("Your hold has expired, so the option is no longer reserved.\nSearch again to see what’s available now.", { reply_markup: inlineKeyboard([[inlineButton("Search flights", "catalog:flights")], [inlineButton("Back to menu", "menu:main")]]) });
});

export default composer;

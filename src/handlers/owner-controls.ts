import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { activeHolds, configureOwner } from "../holiday-store.js";
import { inlineButton, inlineKeyboard, registerMainMenuItem } from "../toolkit/index.js";

registerMainMenuItem({ label: "⚙️ Planner controls", data: "owner:controls", order: 50 });
const composer = new Composer<Ctx>();

const controls = inlineKeyboard([
  [inlineButton("Set hold duration", "owner:duration")],
  [inlineButton("View active holds", "owner:active")],
  [inlineButton("Back to menu", "menu:main")],
]);

composer.callbackQuery("owner:controls", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.editMessageText("Set how long holds last, or check active holds for this planner.", { reply_markup: controls });
});

composer.callbackQuery("owner:duration", async (ctx) => {
  await ctx.answerCallbackQuery();
  ctx.session.step = "owner-expiry";
  await ctx.editMessageText("How many hours should a hold last?\nThe default is 24 hours.", { reply_markup: inlineKeyboard([[inlineButton("Use 24 hours", "owner:duration:24")], [inlineButton("Cancel", "flow:cancel")]]) });
});

composer.callbackQuery("owner:duration:24", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (!ctx.chat) return;
  const result = await configureOwner(ctx, ctx.chat.id, 24);
  const text = result === "owned" ? "These controls are already set up in another chat." : "Holds will now last 24 hours.";
  ctx.session.step = "idle";
  await ctx.editMessageText(text, { reply_markup: controls });
});

composer.callbackQuery("owner:active", async (ctx) => {
  await ctx.answerCallbackQuery();
  const result = ctx.chat ? await activeHolds(ctx, ctx.chat.id) : undefined;
  const text = !result
    ? "Active holds are available after planner controls are set up."
    : !result.authorized
      ? "These controls are already set up in another chat."
      : result.holds.length === 0
        ? "No active holds right now — new holds will appear here."
        : `Active holds:\n${result.holds.map((hold) => `• ${hold.summary}`).join("\n")}`;
  await ctx.editMessageText(text, { reply_markup: controls });
});

composer.on("message:text", async (ctx, next) => {
  if (ctx.session.step !== "owner-expiry") return next();
  const hours = Number(ctx.message.text.trim());
  if (!Number.isInteger(hours) || hours < 1 || hours > 168) {
    await ctx.reply("Choose a whole number from 1 to 168 hours.", { reply_markup: { force_reply: true, input_field_placeholder: "For example: 24" } });
    return;
  }
  if (!ctx.chat) return;
  const result = await configureOwner(ctx, ctx.chat.id, hours);
  ctx.session.step = "idle";
  await ctx.reply(result === "owned" ? "These controls are already set up in another chat." : `Holds will now last ${hours} hours.`, { reply_markup: controls });
});

export default composer;

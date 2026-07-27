import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { cancelKeyboard, finishSearch, validDates } from "../holiday-flow.js";

const composer = new Composer<Ctx>();

function text(ctx: Ctx): string {
  return ctx.message?.text?.trim() ?? "";
}

async function ask(ctx: Ctx, message: string, placeholder: string): Promise<void> {
  await ctx.reply(message, { reply_markup: { force_reply: true, input_field_placeholder: placeholder } });
}

composer.callbackQuery("flow:cancel", async (ctx) => {
  await ctx.answerCallbackQuery();
  ctx.session.step = "idle";
  ctx.session.draft = undefined;
  await ctx.editMessageText("That search is cancelled. Choose a new plan whenever you’re ready.", { reply_markup: cancelKeyboard });
});

composer.on("message:text", async (ctx, next) => {
  const step = ctx.session.step;
  const value = text(ctx);
  if (step === "owner-expiry") return next();
  if (!step || step === "idle") return next();
  const d = ctx.session.draft;
  if (!d) { ctx.session.step = "idle"; return next(); }
  if (value.length < 2 || value.length > 80) {
    await ask(ctx, "I need a little more detail. Try that again.", "Type your answer");
    return;
  }
  switch (step) {
    case "flight-origin": d.origin = value; ctx.session.step = "flight-destination"; await ask(ctx, "Great — where are you flying to?", "Type a city or airport"); return;
    case "flight-destination": d.destination = value; ctx.session.step = "flight-dates"; await ask(ctx, "What are your travel dates?\nUse YYYY-MM-DD to YYYY-MM-DD.", "2026-08-10 to 2026-08-17"); return;
    case "flight-dates":
      if (!validDates(value)) { await ask(ctx, "Use two future dates in this format: YYYY-MM-DD to YYYY-MM-DD.", "2026-08-10 to 2026-08-17"); return; }
      d.dates = value; ctx.session.step = "flight-passengers"; await ask(ctx, "How many passengers are travelling?", "For example: 2"); return;
    case "flight-passengers": {
      const n = Number(value); if (!Number.isInteger(n) || n < 1 || n > 9) { await ask(ctx, "Choose between 1 and 9 passengers.", "For example: 2"); return; }
      d.passengers = n; await finishSearch(ctx); return;
    }
    case "hotel-destination": d.destination = value; ctx.session.step = "hotel-dates"; await ask(ctx, "What are your stay dates?\nUse YYYY-MM-DD to YYYY-MM-DD.", "2026-08-10 to 2026-08-17"); return;
    case "hotel-dates":
      if (!validDates(value)) { await ask(ctx, "Use two future dates in this format: YYYY-MM-DD to YYYY-MM-DD.", "2026-08-10 to 2026-08-17"); return; }
      d.dates = value; ctx.session.step = "hotel-party"; await ask(ctx, "How many rooms and guests?\nUse: rooms, guests.", "For example: 1, 2"); return;
    case "hotel-party": {
      const match = value.match(/^(\d+)\s*,\s*(\d+)$/); if (!match || Number(match[1]) < 1 || Number(match[1]) > 9 || Number(match[2]) < 1 || Number(match[2]) > 20) { await ask(ctx, "Use rooms, guests — for example: 1, 2.", "1, 2"); return; }
      d.rooms = Number(match[1]); d.guests = Number(match[2]); await finishSearch(ctx); return;
    }
    case "experience-location": d.location = value; ctx.session.step = "experience-dates"; await ask(ctx, "What dates suit you?\nUse YYYY-MM-DD to YYYY-MM-DD.", "2026-08-10 to 2026-08-17"); return;
    case "experience-dates":
      if (!validDates(value)) { await ask(ctx, "Use two future dates in this format: YYYY-MM-DD to YYYY-MM-DD.", "2026-08-10 to 2026-08-17"); return; }
      d.dates = value; ctx.session.step = "experience-party"; await ask(ctx, "How many people are joining?", "For example: 2"); return;
    case "experience-party": {
      const n = Number(value); if (!Number.isInteger(n) || n < 1 || n > 20) { await ask(ctx, "Choose between 1 and 20 people.", "For example: 2"); return; }
      d.participants = n; await finishSearch(ctx); return;
    }
    default: return next();
  }
});

export default composer;

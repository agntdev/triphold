import type { Ctx } from "./bot.js";
import { inlineButton, inlineKeyboard } from "./toolkit/index.js";
import { now, recordSearch } from "./holiday-store.js";

export const cancelKeyboard = inlineKeyboard([[inlineButton("Cancel", "flow:cancel"), inlineButton("Back to menu", "menu:main")]]);

export async function beginSearch(ctx: Ctx, kind: "flight" | "hotel" | "experience"): Promise<void> {
  ctx.session.draft = { kind };
  if (kind === "flight") {
    ctx.session.step = "flight-origin";
    await ctx.editMessageText("Where are you flying from?\nType a city or airport.", { reply_markup: cancelKeyboard });
  } else if (kind === "hotel") {
    ctx.session.step = "hotel-destination";
    await ctx.editMessageText("Where would you like to stay?\nType a city or region.", { reply_markup: cancelKeyboard });
  } else {
    ctx.session.step = "experience-location";
    await ctx.editMessageText("Where would you like to explore?\nType a city or region.", { reply_markup: cancelKeyboard });
  }
}

export function validDates(value: string): boolean {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})$/i);
  if (!match) return false;
  return match[1] < match[2];
}

export async function finishSearch(ctx: Ctx): Promise<void> {
  const d = ctx.session.draft;
  if (!d || !ctx.chat) return;
  let summary: string;
  if (d.kind === "flight") summary = `${d.origin} to ${d.destination}, ${d.dates}, ${d.passengers} passenger${d.passengers === 1 ? "" : "s"}`;
  else if (d.kind === "hotel") summary = `${d.destination}, ${d.dates}, ${d.rooms} room${d.rooms === 1 ? "" : "s"}, ${d.guests} guest${d.guests === 1 ? "" : "s"}`;
  else summary = `${d.location}, ${d.dates}, ${d.participants} participant${d.participants === 1 ? "" : "s"}`;
  await recordSearch(ctx, ctx.chat.id, { kind: d.kind, summary, at: now() });
  ctx.session.step = "idle";
  ctx.session.draft = undefined;
  await ctx.reply(`I saved your ${d.kind} search for ${summary}.\nNo live partner options are available right now — try again a little later.`, {
    reply_markup: inlineKeyboard([[inlineButton("Search again", `catalog:${d.kind === "experience" ? "experiences" : `${d.kind}s`}`)], [inlineButton("Back to menu", "menu:main")]]),
  });
}

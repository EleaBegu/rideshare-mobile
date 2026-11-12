"use server";

import { shtoPreferim } from "@/lib/preferimet";

export async function ruajPreferimin(udhetimiId: string) {
  try {
    const inserted = await shtoPreferim(udhetimiId);
    if (inserted === "hyr") return { ok: false as const, reason: "hyr" as const };
    if (inserted === null) return { ok: false as const, reason: "fushe" as const };
    return { ok: true as const, inserted };
  } catch (error) {
    console.error(
      "Ruajtja e preferimit dështoi.",
      error instanceof Error ? error.message : "Gabim i panjohur në server.",
    );
    return { ok: false as const, reason: "server" as const };
  }
}
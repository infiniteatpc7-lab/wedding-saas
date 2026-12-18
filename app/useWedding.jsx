"use client";
import { createContext, useContext } from "react";
import { invitation } from "./catalog";
export const Wedding = createContext(null);
const demos = { en: invitation("en"), gu: invitation("gu") };
export function useWedding(template = "en") {
  return useContext(Wedding) || demos[template];
}
export async function reply(slug, data, yes) {
  const response = await fetch("/api/reply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      slug,
      name: data.get("name"),
      phone: data.get("phone"),
      count: yes ? Number(data.get("guests") || data.get("count")) : 0,
      message: data.get("message") || data.get("note") || "",
    }),
  }).catch(() => null);
  return response?.ok;
}

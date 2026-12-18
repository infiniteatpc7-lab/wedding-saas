"use client";
import English from "./page";
import Gujarati from "./template-2-guj/Kankotri";
import "./template-2-guj/gujarati.css";
import { Wedding } from "./useWedding";
import { invitation } from "./catalog";
export default function Invitation({
  template,
  fields,
  slug,
  preview = false,
}) {
  return (
    <Wedding.Provider
      value={{ ...invitation(template, fields, slug), preview }}
    >
      {template === "gu" ? <Gujarati /> : <English />}
    </Wedding.Provider>
  );
}

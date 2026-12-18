"use client";
import { useState, useEffect } from "react";
import Invitation from "../../Invitation";
export default function Preview() {
  const [data, set] = useState(null);
  useEffect(() => {
    const receive = (e) => {
      if (
        e.source === parent &&
        e.origin === location.origin &&
        e.data?.kind === "draft"
      )
        set(e.data.draft);
    };
    window.addEventListener("message", receive);
    parent.postMessage("ready", location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return data ? (
    <Invitation
      slug="preview"
      preview
      template={data.template}
      fields={data.fields}
    />
  ) : null;
}

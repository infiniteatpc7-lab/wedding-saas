"use client";
import { useState, useRef, useEffect } from "react";
import { defaults, isMedia } from "../catalog";
import "./studio.css";
const label = {
  name1: "First name on invitation",
  name2: "Second name on invitation",
  parents1: "First family",
  parents2: "Second family",
  date: "Wedding date & countdown time (IST)",
  saveImage: "Save the date",
  venueImage: "Venue background",
  music: "Music (MP3)",
  intro: "Intro (MP4)",
  poster: "Intro cover",
  place: "Event venue (blank uses wedding venue)",
  days: "Days before wedding",
  time: "Displayed time",
  welcome: "Invitation line",
  closing: "Closing line",
};
const groups = [
  "Couple & invitation",
  "Event 1",
  "Event 2",
  "Event 3",
  "Event 4",
  "Photos & media",
];
const group = (k) =>
  isMedia(k)
    ? 5
    : /^(title|days|time|note|place)/.test(k)
      ? Number(k.slice(-1)) + 1
      : 0;
async function request(payload, file) {
  const res = await fetch(
    file ? "/api/upload" : "/api/studio",
    file
      ? { method: "POST", body: file }
      : payload
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        : { cache: "no-store" },
  );
  const data = await res.json();
  if (!res.ok) throw Error(data.message);
  return data;
}
function Share({ slug }) {
  const url = location.origin + "/invite/" + slug;
  const [qr, set] = useState("");
  useEffect(() => {
    import("qrcode")
      .then((m) => m.default.toDataURL(url, { width: 600 }))
      .then(set);
  }, [url]);
  return (
    <div className="bar">
      <a href={url} target="_blank" rel="noreferrer">
        Open invitation ↗
      </a>
      <button
        onClick={() =>
          navigator.clipboard
            ?.writeText(url)
            .catch(() => prompt("Copy link", url)) ?? prompt("Copy link", url)
        }
      >
        Copy link
      </button>
      {qr && (
        <a download={slug + ".png"} href={qr}>
          Download QR
        </a>
      )}
      {/^(localhost|127\.)/.test(location.hostname) && (
        <span>
          Local link only. Open admin on your public domain before sharing.
        </span>
      )}
    </div>
  );
}
export default function Studio() {
  const [rows, list] = useState(null),
    [draft, edit] = useState(null),
    [busy, setBusy] = useState(false),
    [msg, notify] = useState(""),
    [wide, setWide] = useState(false),
    [dirty, mark] = useState(false);
  const frame = useRef(null);
  useEffect(() => {
    let active = true;
    request()
      .then((data) => {
        if (active) list(data);
      })
      .catch(() => {});
    document.title = "Invitation studio";
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    function send() {
      frame.current?.contentWindow?.postMessage(
        {
          kind: "draft",
          draft: draft && { template: draft.template, fields: draft.fields },
        },
        location.origin,
      );
    }
    function ready(e) {
      if (e.origin === location.origin && e.data === "ready") send();
    }
    send();
    window.addEventListener("message", ready);
    function warn(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("message", ready);
      window.removeEventListener("beforeunload", warn);
    };
  }, [draft, dirty]);
  function open(item) {
    if (dirty && !confirm("Discard unsaved changes?")) return;
    edit(item);
    mark(false);
    notify("");
  }
  function change(k, v) {
    edit((d) => ({ ...d, fields: { ...d.fields, [k]: v } }));
    mark(true);
    notify("");
  }
  async function run(action, password, email) {
    setBusy(true);
    notify("");
    try {
      const result = await request({
        action,
        password,
        email,
        slug: draft?.slug,
        template: draft?.template,
        fields: draft?.fields,
      });
      list(action === "logout" ? null : result);
      if (draft) {
        edit(result.find((x) => x.slug === draft.slug));
        mark(false);
        notify(
          action === "publish"
            ? "Published"
            : action === "unpublish"
              ? "Unpublished"
              : "Draft saved",
        );
      }
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(k, file) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await request(null, file);
      if (
        !url.endsWith(k === "intro" ? ".mp4" : k === "music" ? ".mp3" : ".webp")
      )
        throw Error("Wrong media type");
      change(k, url);
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  const status = <div role="status">{busy ? "Working…" : msg}</div>;
  if (!rows)
    return (
      <div className="studio">
        <form
          className="box login"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              "login",
              e.currentTarget.password.value,
              e.currentTarget.email.value,
            );
          }}
        >
          <h1>Invitation studio</h1>
          <label>
            Admin email
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Admin password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            Sign in
          </button>
          {status}
        </form>
      </div>
    );
  if (!draft)
    return (
      <div className="studio">
        <div className="library">
          <div className="bar">
            <h1>Invitations</h1>
            <a href="/templates" target="_blank">
              View designs ↗
            </a>
            <button onClick={() => run("logout")}>Sign out</button>
          </div>
          <div className="bar">
            {["en", "gu"].map((t) => (
              <button
                key={t}
                className="primary"
                onClick={() =>
                  open({
                    template: t,
                    fields: defaults(t),
                    slug: "",
                    fresh: true,
                  })
                }
              >
                + {t === "en" ? "English" : "ગુજરાતી"}
              </button>
            ))}
            <button
              onClick={() =>
                request()
                  .then(list)
                  .catch((e) => notify(e.message))
              }
            >
              Refresh replies
            </button>
          </div>
          {status}
          {rows.map((r) => (
            <div className="box" key={r.slug}>
              <h2>
                {r.fields.name1} & {r.fields.name2}
              </h2>
              <p>
                /invite/{r.slug} ·{" "}
                {r.published
                  ? r.changed
                    ? "Live with draft changes"
                    : "Live"
                  : "Draft"}{" "}
                · {r.replies.length} replies
              </p>
              <div className="bar">
                <button onClick={() => open(r)}>Edit</button>
                <button
                  onClick={() =>
                    open({
                      template: r.template,
                      fields: r.fields,
                      slug: "",
                      fresh: true,
                    })
                  }
                >
                  Duplicate
                </button>
              </div>
              {r.published && <Share slug={r.slug} />}
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div className="studio">
      <div className="bar toolbar">
        <button disabled={busy} onClick={() => open(null)}>
          ← Invitations
        </button>
        <button
          disabled={busy}
          onClick={() => run(draft.fresh ? "create" : "save")}
        >
          Save draft
        </button>
        {!draft.fresh && (
          <button
            className="primary"
            disabled={busy}
            onClick={() =>
              confirm("Make these details visible to anyone with the link?") &&
              run("publish")
            }
          >
            Publish
          </button>
        )}
        {draft.published && (
          <button
            disabled={busy || dirty}
            onClick={() =>
              confirm("Disable the guest link?") && run("unpublish")
            }
          >
            Unpublish
          </button>
        )}
        {status}
        {dirty && "Unsaved"}
      </div>
      <div className="workspace">
        <div className="box editor">
          <label>
            Guest link · /invite/
            <input
              disabled={!draft.fresh || busy}
              placeholder="e.g. riya-arjun-2027"
              value={draft.slug}
              onChange={(e) => {
                edit({ ...draft, slug: e.target.value.toLowerCase() });
                mark(true);
              }}
            />
          </label>
          {draft.published && <Share slug={draft.slug} />}
          <p>
            Keep text short and check both preview sizes. Match the last event
            time to the countdown.
          </p>
          {groups.map((name, i) => (
            <details key={name} open={i === 0}>
              <summary>{name}</summary>
              {Object.entries(draft.fields)
                .filter(([k]) => group(k) === i)
                .map(([k, v]) => (
                  <label key={k}>
                    {label[k] ||
                      label[k.slice(0, -1)] ||
                      (k.startsWith("photo")
                        ? "Photo " + (1 + Number(k.slice(-1)))
                        : k
                            .replace(/^./, (s) => s.toUpperCase())
                            .replace(/^(Title|Note)\d/, "$1"))}
                    {isMedia(k) ? (
                      <>
                        <a href={v} target="_blank" rel="noreferrer">
                          View ↗
                        </a>
                        <input
                          type="file"
                          disabled={busy}
                          accept={
                            k === "music"
                              ? "audio/mpeg"
                              : k === "intro"
                                ? "video/mp4"
                                : "image/*"
                          }
                          onChange={(e) => upload(k, e.target.files[0])}
                        />
                        <button
                          disabled={busy}
                          onClick={() => change(k, defaults(draft.template)[k])}
                        >
                          Restore original
                        </button>
                      </>
                    ) : (
                      <input
                        disabled={busy}
                        type={
                          k === "date"
                            ? "datetime-local"
                            : k.startsWith("days")
                              ? "number"
                              : "text"
                        }
                        value={v}
                        onChange={(e) => change(k, e.target.value)}
                      />
                    )}
                  </label>
                ))}
            </details>
          ))}
          <details>
            <summary>Guest replies ({draft.replies?.length || 0})</summary>
            {draft.replies?.map((x) => (
              <p key={x.phone}>
                {x.name} · {x.phone} ·{" "}
                {x.count ? x.count + " attending" : "Declined"}
                <br />
                {x.message}
              </p>
            ))}
          </details>
        </div>
        <div className="viewer">
          <div className="bar">
            <button onClick={() => setWide(!wide)}>
              {wide ? "Phone" : "Desktop"} preview
            </button>
            <button
              onClick={() => frame.current.contentWindow.location.reload()}
            >
              Replay intro
            </button>
          </div>
          <div className="screen">
            <iframe
              title="Draft invitation"
              ref={frame}
              src="/admin/preview"
              style={{ width: wide ? 1280 : 390 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

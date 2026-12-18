"use client";
import { useState, useRef, useEffect } from "react";
import { partBytes, maxSongBytes } from "../songLimits";
import { defaults, isMedia, sections } from "../catalog";
import "./studio.css";
const label = {
  name1: "First name on invitation",
  name2: "Second name on invitation",
  parents1: "First family",
  parents2: "Second family",
  date: "Wedding date & countdown time (IST)",
  saveImage: "Save the date",
  venueImage: "Venue background",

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
  const [progress, setProgress] = useState(null);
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
  async function uploadSong(file) {
    if (!file) return;
    if (!file.size || file.size > maxSongBytes)
      return notify("Choose an MP3 up to 16 MB.");
    setBusy(true);
    setProgress(0);
    notify("");
    try {
      let path = "";
      for (let offset = 0; offset < file.size; offset += partBytes) {
        const params = new URLSearchParams({
          name: file.name,
          part: String(offset / partBytes),
          total: String(file.size),
          path,
        });
        const res = await fetch("/api/songs?" + params, {
          method: "POST",
          body: file.slice(offset, offset + partBytes),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.path)
          throw Error(data?.message || "Song upload failed. Try again.");
        path = data.path;
        setProgress(
          Math.min(100, Math.round(((offset + partBytes) * 100) / file.size)),
        );
      }
      edit((d) => ({
        ...d,
        songName: file.name,
        fields: { ...d.fields, music: path },
      }));
      mark(true);
      notify("Song ready. Save the draft or publish to update the guest link.");
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }
  async function upload(k, file) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await request(null, file);
      if (!url.endsWith(k === "intro" ? ".mp4" : ".webp"))
        throw Error("Wrong media type");
      change(k, url);
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  const status = (
    <div role="status">
      {progress !== null
        ? "Uploading song " + progress + "%"
        : busy
          ? "Working…"
          : msg}
    </div>
  );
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
                      songName: r.songName,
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
          <details className="sectionEditor">
            <summary>Visible sections</summary>
            <p>
              Checked sections appear on this invitation. Publish to update the
              guest link.
            </p>
            {Object.entries(sections[draft.template]).map(([key, title]) => {
              const hidden = draft.fields.hiddenSections ?? [];
              return (
                <label key={key}>
                  {title}
                  <input
                    type="checkbox"
                    role="switch"
                    checked={!hidden.includes(key)}
                    disabled={busy}
                    onChange={(e) =>
                      change(
                        "hiddenSections",
                        e.target.checked
                          ? hidden.filter((x) => x !== key)
                          : [...hidden, key],
                      )
                    }
                  />
                </label>
              );
            })}
            <button
              disabled={busy || !draft.fields.hiddenSections?.length}
              onClick={() => change("hiddenSections", [])}
            >
              Show all
            </button>
          </details>
          <details className="songEditor">
            <summary>Music</summary>
            <p>
              {draft.fields.music === defaults(draft.template).music
                ? "Original invitation song"
                : draft.songName || "Custom song"}
            </p>
            <audio
              controls
              preload="none"
              key={draft.fields.music}
              src={draft.fields.music}
              aria-label="Preview invitation song"
            />
            <label>
              Choose an MP3 up to 16 MB
              <input
                type="file"
                accept=".mp3,audio/mpeg"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files[0];
                  e.target.value = "";
                  uploadSong(file);
                }}
              />
            </label>
            <button
              disabled={
                busy || draft.fields.music === defaults(draft.template).music
              }
              onClick={() => change("music", defaults(draft.template).music)}
            >
              Restore original song
            </button>
            <p>Publish to change the music for this invitation.</p>
          </details>
          {groups.map((name, i) => (
            <details key={name} open={i === 0}>
              <summary>{name}</summary>
              {Object.entries(draft.fields)
                .filter(
                  ([k]) =>
                    k !== "hiddenSections" && k !== "music" && group(k) === i,
                )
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
                          accept={k === "intro" ? "video/mp4" : "image/*"}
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

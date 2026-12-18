import React, { useState } from "react";
import { motion } from "framer-motion";
import { useWedding, reply } from "./useWedding";

export function Venue() {
  const w = useWedding();
  const location = encodeURIComponent(w.venue + ", " + w.address);
  return (
    <section
      className="venue"
      style={{
        backgroundImage:
          "linear-gradient(#fff4e1ca,#fff4e15c),url(" + w.venueImage + ")",
      }}
    >
      <small>The venue</small>
      <h2>{w.venue}</h2>
      <p>{w.address}</p>
      <iframe
        title="Wedding venue map"
        loading="lazy"
        src={
          "https://maps.google.com/maps?q=" + location + "&z=16&output=embed"
        }
      />
      <a
        className="pill"
        href={"https://www.google.com/maps/dir/?api=1&destination=" + location}
        target="_blank"
        rel="noopener noreferrer"
      >
        Get directions ↗
      </a>
    </section>
  );
}
export function Reply() {
  const w = useWedding();
  const [attend, set] = useState(true),
    [sent, preview] = useState(false);
  return (
    <section className="reply">
      <small>Be our guest</small>
      <h2>Kindly respond</h2>
      <p>Will you join us in {w.city}? We’d love to celebrate with you.</p>
      <form
        hidden={sent}
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            w.slug &&
            !w.preview &&
            !(await reply(w.slug, new FormData(e.currentTarget), attend))
          )
            return alert("Unable to save. Check your details and retry.");
          preview(true);
        }}
      >
        <label>
          Your name
          <input
            name="name"
            required
            autoComplete="name"
            placeholder="Full name"
            pattern=".*\S.*"
          />
        </label>
        <label>
          Phone number
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            pattern="[0-9 +]{7,18}"
            placeholder="+91 …"
          />
        </label>
        <fieldset>
          <legend>Will you attend?</legend>
          {["Joyfully yes", "Regretfully no"].map((text, i) => (
            <button
              type="button"
              key={text}
              aria-pressed={attend === (i === 0)}
              onClick={() => set(i === 0)}
            >
              {text}
            </button>
          ))}
        </fieldset>
        <label hidden={!attend}>
          Guests including you
          <input
            name="guests"
            type="number"
            min="1"
            required
            disabled={!attend}
            defaultValue="1"
          />
        </label>
        <label>
          A message for the couple
          <textarea name="message" placeholder="Your wishes for us…" />
        </label>
        <button className="pill">
          {w.slug ? "Send RSVP" : "Preview RSVP"}
        </button>
      </form>
      {sent && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3>{attend ? "See you there!" : "We’ll miss you"}</h3>
          <p>
            {attend
              ? "We can’t wait to celebrate with you."
              : "Thank you for letting us know."}
          </p>
          <button className="pill" onClick={() => preview(false)}>
            Change reply
          </button>
        </motion.div>
      )}
      <p className="note">
        {w.slug
          ? "Use the same phone number to update your reply."
          : "Sample invitation · Replies are not collected."}
      </p>
    </section>
  );
}
export function Postcard({ date }) {
  const w = useWedding();
  return (
    <>
      <footer>
        <motion.div
          className="postcard"
          initial={{ y: 35, rotate: -3 }}
          whileInView={{ y: 0, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85 }}
        >
          <div>
            <h2>Thank you</h2>
            <p>{w.thanks}</p>With love,<h3>{w.names.join(" & ")}</h3>
          </div>
          <div>
            <aside>
              <motion.b
                initial={{ scale: 1.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.45 }}
                viewport={{ once: true }}
              >
                {w.city}
                <br />
                {date}
                <br />
                India
              </motion.b>
              <span>{w.names.map((n) => n[0]).join("&")}</span>
            </aside>
            <small>To</small>
            <em>Our dear family</em>
            <em>& friends,</em>
            <em>with all our love</em>
          </div>
        </motion.div>
      </footer>
      <p className="credit">
        A little piece of forever, developed by <b>Saunak Ahir</b>.
      </p>
    </>
  );
}

"use client";
import { useState } from "react";
import { useCollection } from "@/components/api";
import { Page, Card, Empty, Del } from "@/components/ui";

const TINTS = ["#f7d6cc", "#d4ece2", "#d6e4f4", "#f4e6b8", "#e3d9f3", "#f6dfe8"];

export default function Vision() {
  const { items, add, remove } = useCollection("vision");
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [tint, setTint] = useState(TINTS[0]);
  const [err, setErr] = useState("");
  const submit = (e) => {
    e.preventDefault();
    setErr("");
    const url = image.trim();
    if (url && !/^https:\/\//i.test(url)) { setErr("Image link must start with https://"); return; }
    if (!text.trim() && !url) return;
    add({ text: text.trim(), image: url, tint });
    setText(""); setImage("");
  };
  return (
    <Page kicker="What 2027 looks like" title="Vision board">
      <Card title="Add to your board">
        <form className="stack" onSubmit={submit}>
          <input className="input" placeholder="A word, quote or dream, e.g. Trip to Ladakh" value={text} onChange={(e) => setText(e.target.value)} />
          <input className="input sm" placeholder="Image link (optional, https://…)" value={image} onChange={(e) => setImage(e.target.value)} />
          <div className="row">
            {TINTS.map((t) => <button type="button" key={t} className={`swatch ${tint === t ? "on" : ""}`} style={{ background: t }} onClick={() => setTint(t)} aria-label="Card colour" />)}
            <button className="btn" style={{ marginLeft: "auto" }}>Pin it</button>
          </div>
          {err && <div className="error">{err}</div>}
        </form>
      </Card>
      <div style={{ marginTop: 18 }}>
        {items.length === 0 && <Empty>Pin your first dream above.</Empty>}
        <div className="vision">
          {items.map((v) => (
            <div key={v.id} className="vcard" style={{ background: v.tint || TINTS[0] }}>
              {v.image && <img src={v.image} alt={v.text || "Vision"} loading="lazy" referrerPolicy="no-referrer" />}
              {v.text && (v.image ? <div className="vcap">{v.text}</div> : <div className="vtext">{v.text}</div>)}
              <span className="vx"><Del onClick={() => remove(v.id)} /></span>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";

async function request(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { "content-type": "application/json", ...(opts.headers || {}) },
    cache: "no-store",
  });
  if (res.status === 401) {
    window.location.href = "/login?next=" + encodeURIComponent(window.location.pathname);
    throw new Error("Not signed in");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  list: (col, query = {}) => request(`/api/data/${col}?` + new URLSearchParams(query).toString()),
  create: (col, body) => request(`/api/data/${col}`, { method: "POST", body: JSON.stringify(body) }),
  update: (col, id, body) => request(`/api/data/${col}/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (col, id) => request(`/api/data/${col}/${id}`, { method: "DELETE" }),
  upsert: (col, match, set) => request(`/api/data/${col}`, { method: "PUT", body: JSON.stringify({ match, set }) }),
};

// A live list from one collection, with optimistic add / update / remove.
export function useCollection(col, query = {}) {
  const key = JSON.stringify(query);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api.list(col, JSON.parse(key)));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [col, key]);

  useEffect(() => { reload(); }, [reload]);

  const add = useCallback(async (body) => {
    const tempId = "tmp-" + Math.random().toString(36).slice(2);
    setItems((xs) => [...xs, { id: tempId, ...body }]);
    try {
      const doc = await api.create(col, body);
      setItems((xs) => xs.map((x) => (x.id === tempId ? doc : x)));
      return doc;
    } catch (e) {
      setItems((xs) => xs.filter((x) => x.id !== tempId));
      setError(e.message);
    }
  }, [col]);

  const update = useCallback(async (id, patch) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    try { await api.update(col, id, patch); } catch (e) { setError(e.message); reload(); }
  }, [col, reload]);

  const remove = useCallback(async (id) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    try { await api.remove(col, id); } catch (e) { setError(e.message); reload(); }
  }, [col, reload]);

  return { items, setItems, loading, error, reload, add, update, remove };
}

// One document identified by key fields (e.g. {date}) that is created on first save.
export function useKeyedDoc(col, match, defaults = {}) {
  const key = JSON.stringify(match);
  const [doc, setDoc] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const timer = useRef();
  const pending = useRef({});

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.list(col, JSON.parse(key)).then((rows) => {
      if (alive) { setDoc({ ...defaults, ...(rows[0] || {}) }); setLoading(false); }
    }).catch(() => alive && setLoading(false));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [col, key]);

  // save merges patches and debounces writes so typing doesn't spam the DB
  const save = useCallback((patch, { immediate = false } = {}) => {
    setDoc((d) => ({ ...d, ...patch }));
    pending.current = { ...pending.current, ...patch };
    clearTimeout(timer.current);
    const flush = () => {
      const set = pending.current;
      pending.current = {};
      api.upsert(col, JSON.parse(key), set).catch(() => {});
    };
    if (immediate) flush(); else timer.current = setTimeout(flush, 500);
  }, [col, key]);

  return { doc, save, loading };
}

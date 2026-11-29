import { useEffect, useState, useCallback } from "react";
import { api } from "./api";
import { useSocket } from "./socket";

// Fetches `url` on mount, then listens on `socketEvent` (e.g. "batches:changed")
// to keep the list live without polling. Also returns a `reload()` you can call
// after a POST/PUT/DELETE to force a fresh fetch instead of waiting on the socket.
export function useLiveCollection<T extends { _id?: string; id?: string }>(
  url: string,
  socketEvent?: string
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { socket } = useSocket();

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get<T[]>(url);
      setData(res.data);
      setError("");
    } catch (err) {
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!socketEvent || !socket) return;
    const handler = () => reload();
    socket.on(socketEvent, handler);
    return () => {
      socket.off(socketEvent, handler);
    };
  }, [socketEvent, reload, socket]);

  return { data, loading, error, reload, setData };
}
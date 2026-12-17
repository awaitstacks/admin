// ════════════════════════════════════════════════════════════════
//  useTicketUnread.js — "Ungalukku pudhu reply vandhirukku" (ticket pages)
//   • Ovvoru ticket kum evvalavu replies paathom nu indha browser la nyabagam (login aal wise)
//   • Ticket ah open panni replies paatha odane "read" aagum
//   • Puthusaa reply vandhaa: row la "N new", mela banner, toast, tab title la (N)
//  Pudhusaa paakkura ticket (mudhal thadava) — pazhaya replies ellaam "read" nu eduthukkum
// ════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState } from "react";

const readMap = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") || {};
  } catch {
    return {};
  }
};
const saveMap = (key, map) => {
  try {
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // storage illana paravaillai — indha page la mattum velai seiyum
  }
};

// who = login aal ("staff-<id>" / "admin" / "touradmin")
export default function useTicketUnread(queries, who, onNewReply) {
  const key = `gv-ticket-seen:${who}`;
  const [seen, setSeen] = useState(() => readMap(key));
  const prevUnread = useRef({});
  const onNewRef = useRef(onNewReply);
  onNewRef.current = onNewReply;

  // Login aal maarinaa (staff details late ah vandhaa) avanga map
  useEffect(() => {
    setSeen(readMap(key));
    prevUnread.current = {};
  }, [key]);

  // Mudhal thadava paakkura tickets — ippo irukra replies ellaam read
  useEffect(() => {
    const fresh = (queries || []).filter((q) => seen[q._id] === undefined);
    if (!fresh.length) return;
    const next = { ...seen };
    fresh.forEach((q) => {
      next[q._id] = q.replyCount || 0;
    });
    saveMap(key, next);
    setSeen(next);
  }, [queries, seen, key]);

  const unreadOf = useCallback(
    (q) => {
      if (!q || seen[q._id] === undefined) return 0;
      return Math.max(0, (q.replyCount || 0) - seen[q._id]);
    },
    [seen],
  );

  // Ticket open panni replies load aanadhum — count ah read nu save
  const markSeen = useCallback(
    (id, count) => {
      setSeen((cur) => {
        if (cur[id] !== undefined && cur[id] >= count) return cur;
        const next = { ...readMap(key), ...cur, [id]: count };
        saveMap(key, next);
        return next;
      });
    },
    [key],
  );

  // Pudhusaa vandha reply ku toast (page open la irukkumbodhu)
  useEffect(() => {
    (queries || []).forEach((q) => {
      const u = unreadOf(q);
      const before = prevUnread.current[q._id];
      if (before !== undefined && u > before) onNewRef.current?.(q, u);
      prevUnread.current[q._id] = u;
    });
  }, [queries, unreadOf]);

  const unreadTickets = (queries || []).filter((q) => unreadOf(q) > 0);
  const totalUnread = unreadTickets.reduce((n, q) => n + unreadOf(q), 0);

  // Browser tab la "(2) …" — vera tab la irundhaalum theriyum
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s+/, "");
    document.title = totalUnread ? `(${totalUnread}) ${base}` : base;
    return () => {
      document.title = document.title.replace(/^\(\d+\)\s+/, "");
    };
  }, [totalUnread]);

  return { unreadOf, markSeen, unreadTickets, totalUnread };
}
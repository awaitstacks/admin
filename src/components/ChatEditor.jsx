
// ════════════════════════════════════════════════════════════════
//  ChatEditor.jsx — ticket reply ku Teams / Outlook maadhiri editor
//   • RichEditor  — toolbar: B I U S | Bullets Numbering | Highlight, Font colour, Font size |
//                   Quote, Link, Code | Emoji | ⋯ More formatting options
//                   Enter = adutha line; Ctrl+Enter (Mac la ⌘+Enter) = Send
//   • RichText    — save aana message ah formatting oda kaattum (pazhaya messages um apdiye varum)
//   • EmojiPicker — emoji popup (recent emojis indha browser la nyabagam)
//   • ReactionBar / ReactButton — reply ku 👍 ❤️ maadhiri reaction
//
//  Message DB la text ah dhaan save aagum (HTML illa — safe), indha markers oda:
//   **bold**   _italic_   ++underline++   ~~strike~~   `code`   [text](https://link)
//   {h:yellow}highlight{/h}   {c:red}font colour{/c}   {z:large}font size{/z}   (fixed values mattum)
//   "- item" = bullet line    "1. item" = numbered line    "> text" = quote line
// ════════════════════════════════════════════════════════════════
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// ─── Colours + sizes (fixed list mattum) ─────────────────────────
// mine = green bubble la padikka mudiyura light colour
export const HIGHLIGHTS = [
  { key: "yellow", label: "Yellow", hex: "#fef08a" },
  { key: "green", label: "Green", hex: "#bbf7d0" },
  { key: "cyan", label: "Turquoise", hex: "#a5f3fc" },
  { key: "pink", label: "Pink", hex: "#fbcfe8" },
  { key: "orange", label: "Orange", hex: "#fed7aa" },
  { key: "gray", label: "Gray", hex: "#e5e7eb" },
];
export const FONT_COLORS = [
  { key: "red", label: "Red", hex: "#dc2626", mine: "#fecaca" },
  { key: "orange", label: "Orange", hex: "#ea580c", mine: "#fed7aa" },
  { key: "green", label: "Green", hex: "#15803d", mine: "#bbf7d0" },
  { key: "blue", label: "Blue", hex: "#2563eb", mine: "#bfdbfe" },
  { key: "purple", label: "Purple", hex: "#9333ea", mine: "#e9d5ff" },
  { key: "gray", label: "Gray", hex: "#6b7280", mine: "#e5e7eb" },
];
// font = editor la <font size="n">, cls = message la kaattum size
export const SIZES = [
  { key: "small", label: "Small", font: "2", cls: "text-xs" },
  { key: "normal", label: "Normal", font: "3", cls: "" },
  { key: "large", label: "Large", font: "4", cls: "text-lg" },
  { key: "xl", label: "Extra large", font: "5", cls: "text-2xl" },
];
const HL = Object.fromEntries(HIGHLIGHTS.map((c) => [c.key, c]));
const FC = Object.fromEntries(FONT_COLORS.map((c) => [c.key, c]));
const SZ = Object.fromEntries(SIZES.map((c) => [c.key, c]));
const AUTO_TEXT = "#111827";

const rgbOf = (v) => {
  const s = String(v || "").trim().toLowerCase();
  if (s.startsWith("#")) {
    const h = s.length === 4 ? s.slice(1).split("").map((x) => x + x).join("") : s.slice(1);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
  }
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (!m) return "";
  const parts = m[1].split(",").map((x) => x.trim());
  if (parts.length === 4 && Number(parts[3]) === 0) return ""; // transparent
  return parts.slice(0, 3).map((x) => Math.round(Number(x))).join(",");
};
const keyOf = (list, v) => {
  const rgb = rgbOf(v);
  return rgb ? list.find((c) => rgbOf(c.hex) === rgb)?.key || "" : "";
};
const sizeKeyOf = (font) => SIZES.find((x) => x.font === String(font || ""))?.key || "";

const SAFE_HREF = /^(https?:\/\/|mailto:)/i;
const cleanHref = (raw) => {
  const v = String(raw || "").trim();
  if (!v) return "";
  if (SAFE_HREF.test(v)) return v;
  if (/^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(v)) return `mailto:${v}`;
  return `https://${v.replace(/^\/+/, "")}`;
};

// ─── Text ↔ formatting ───────────────────────────────────────────
// inner = content group, color = colour / size group, href = link group, pre = munnaadi irukura extra char group
const INLINE = [
  { t: "code", re: /`([^`\n]+)`/, inner: 1, raw: true },
  { t: "a", re: /\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/, inner: 1, href: 2 },
  { t: "b", re: /\*\*([\s\S]+?)\*\*/, inner: 1 },
  { t: "u", re: /\+\+([\s\S]+?)\+\+/, inner: 1 },
  { t: "s", re: /~~([\s\S]+?)~~/, inner: 1 },
  { t: "h", re: /\{h:([a-z]+)\}([\s\S]+?)\{\/h\}/, color: 1, inner: 2 },
  { t: "c", re: /\{c:([a-z]+)\}([\s\S]+?)\{\/c\}/, color: 1, inner: 2 },
  { t: "z", re: /\{z:([a-z]+)\}([\s\S]+?)\{\/z\}/, color: 1, inner: 2 },
  // _italic_ — word kulla irukura _ (file_name maadhiri) italic aagaadhu
  { t: "i", re: /(^|[^A-Za-z0-9_])_([^_\s](?:[^_]*?[^_\s])?)_(?![A-Za-z0-9_])/, pre: 1, inner: 2 },
];

const parseInline = (str) => {
  const out = [];
  let rest = String(str || "");
  while (rest) {
    let best = null;
    INLINE.forEach((p) => {
      const m = p.re.exec(rest);
      if (!m) return;
      const start = m.index + (p.pre ? m[p.pre].length : 0);
      if (!best || start < best.start) best = { p, m, start, end: m.index + m[0].length };
    });
    if (!best) {
      out.push({ t: "text", s: rest });
      break;
    }
    const { p, m } = best;
    if (best.start) out.push({ t: "text", s: rest.slice(0, best.start) });
    out.push({
      t: p.t,
      color: p.color ? m[p.color] : "",
      href: p.href ? m[p.href] : "",
      children: p.raw ? [{ t: "text", s: m[p.inner] }] : parseInline(m[p.inner]),
    });
    rest = rest.slice(best.end);
  }
  return out;
};

const BULLET_RE = /^\s*[-•]\s+/;
const NUMBER_RE = /^\s*\d+[.)]\s+/;
const QUOTE_RE = /^\s*>\s?/;

// Lines ah p / ul / ol / q (quote) blocks ah
const parseBlocks = (text) => {
  const blocks = [];
  String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .forEach((line) => {
      let type = "p";
      let body = line;
      if (QUOTE_RE.test(line)) {
        type = "q";
        body = line.replace(QUOTE_RE, "");
      } else if (BULLET_RE.test(line)) {
        type = "ul";
        body = line.replace(BULLET_RE, "");
      } else if (NUMBER_RE.test(line)) {
        type = "ol";
        body = line.replace(NUMBER_RE, "");
      }
      const last = blocks[blocks.length - 1];
      if (type !== "p" && last && last.type === type) last.items.push(body);
      else blocks.push(type === "p" ? { type, text: body } : { type, items: [body] });
    });
  return blocks;
};

// Marker kulla space vandhaa veliya thallum ("** hi**" → " **hi**")
const wrap = (open, inner, close = open) => {
  if (!inner) return "";
  return inner
    .split("\n")
    .map((seg) => {
      const m = seg.match(/^(\s*)([\s\S]*?)(\s*)$/);
      return m[2] ? `${m[1]}${open}${m[2]}${close}${m[3]}` : seg;
    })
    .join("\n");
};

const MARKS = { B: "**", STRONG: "**", I: "_", EM: "_", U: "++", S: "~~", STRIKE: "~~", DEL: "~~" };
const plain = (s) => String(s || "").replace(/\u00a0/g, " ").replace(/\u200b/g, "");

// Editor la irukura content → markers oda text
const inlineOf = (node) => {
  if (node.nodeType === 3) return plain(node.nodeValue);
  if (node.nodeType !== 1) return "";
  const tag = node.tagName;
  if (tag === "BR") return "\n";
  if (tag === "CODE") {
    const code = plain(node.textContent).replace(/`/g, "'").replace(/\n/g, " ");
    return code.trim() ? wrap("`", code) : code;
  }
  let inner = [...node.childNodes].map(inlineOf).join("");
  if (tag === "DIV" || tag === "P" || tag === "LI" || tag === "BLOCKQUOTE") return `${inner}\n`;
  if (tag === "A") {
    const href = node.getAttribute("href") || "";
    const label = inner.replace(/[[\]]/g, "").replace(/\n/g, " ");
    if (!SAFE_HREF.test(href) || !label.trim()) return inner;
    const bare = href.replace(/^https?:\/\//i, "");
    return label.trim() === href || label.trim() === bare ? label : wrap("[", label, `](${href})`);
  }
  // <i style="background…"> maadhiri — mark um colour um rendum serthu
  if (MARKS[tag]) inner = wrap(MARKS[tag], inner);
  else if (tag === "SPAN" || tag === "FONT") {
    const st = node.style || {};
    const weight = String(st.fontWeight || "");
    if (weight === "bold" || Number(weight) >= 600) inner = wrap("**", inner);
    if (st.fontStyle === "italic") inner = wrap("_", inner);
    const deco = `${st.textDecoration || ""} ${st.textDecorationLine || ""}`;
    if (deco.includes("underline")) inner = wrap("++", inner);
    if (deco.includes("line-through")) inner = wrap("~~", inner);
  }
  // Highlight / font colour / size (span style illa <font color / size>)
  const bg = keyOf(HIGHLIGHTS, node.style?.backgroundColor);
  const fg = keyOf(FONT_COLORS, node.style?.color || node.getAttribute?.("color"));
  const size = tag === "FONT" ? sizeKeyOf(node.getAttribute("size")) : "";
  if (size && size !== "normal") inner = wrap(`{z:${size}}`, inner, "{/z}");
  if (fg) inner = wrap(`{c:${fg}}`, inner, "{/c}");
  if (bg) inner = wrap(`{h:${bg}}`, inner, "{/h}");
  return inner;
};

const BLOCK_TAGS = new Set(["DIV", "P", "UL", "OL", "BLOCKQUOTE"]);
const hasBlockChild = (node) => [...node.childNodes].some((c) => c.nodeType === 1 && BLOCK_TAGS.has(c.tagName));

const serializeLines = (root) => {
  const lines = [];
  let buf = "";
  const pushText = (s) => s.split("\n").forEach((l) => lines.push(l));
  const flush = () => {
    if (buf) pushText(buf.replace(/\n$/, ""));
    buf = "";
  };
  const walk = (node) => {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 1 && (n.tagName === "UL" || n.tagName === "OL")) {
        flush();
        let k = 0;
        [...n.children].forEach((li) => {
          if (li.tagName !== "LI") return;
          k += 1;
          const body = inlineOf(li).replace(/\n+$/, "").replace(/\n/g, " ");
          lines.push(n.tagName === "UL" ? `- ${body}` : `${k}. ${body}`);
        });
        return;
      }
      if (n.nodeType === 1 && n.tagName === "BLOCKQUOTE") {
        flush();
        serializeLines(n).forEach((l) => lines.push(`> ${l.replace(QUOTE_RE, "")}`));
        return;
      }
      if (n.nodeType === 1 && (n.tagName === "DIV" || n.tagName === "P")) {
        flush();
        if (hasBlockChild(n)) walk(n);
        else pushText(inlineOf(n).replace(/\n$/, ""));
        return;
      }
      buf += inlineOf(n);
    });
    flush();
  };
  walk(root);
  return lines;
};

const serialize = (root) => {
  const lines = serializeLines(root);
  while (lines.length && /^(>\s*)?$/.test(lines[lines.length - 1].trim())) lines.pop(); // kadaisi kaali lines / kaali quote
  return lines.join("\n").replace(/\s+$/, "").replace(/^\n+/, "");
};

// Text → editor la kaatta DOM (edit pannumbodhu)
const INLINE_TAG = { b: "b", i: "i", u: "u", s: "s", code: "code" };
const inlineDom = (nodes, parent) => {
  nodes.forEach((n) => {
    if (n.t === "text") {
      parent.appendChild(document.createTextNode(n.s));
      return;
    }
    let el;
    if (n.t === "h" || n.t === "c") {
      el = document.createElement("span");
      if (n.t === "h") el.style.backgroundColor = HL[n.color]?.hex || "";
      else el.style.color = FC[n.color]?.hex || "";
    } else if (n.t === "z") {
      el = document.createElement("font");
      el.setAttribute("size", SZ[n.color]?.font || "3");
    } else if (n.t === "a") {
      el = document.createElement("a");
      el.setAttribute("href", n.href);
    } else {
      el = document.createElement(INLINE_TAG[n.t]);
    }
    inlineDom(n.children, el);
    parent.appendChild(el);
  });
};
const lineDiv = (text) => {
  const div = document.createElement("div");
  if (text) inlineDom(parseInline(text), div);
  else div.appendChild(document.createElement("br"));
  return div;
};
const fillEditor = (el, text) => {
  el.replaceChildren();
  if (text) fillBlocks(el, text);
};
const fillBlocks = (el, text) => {
  parseBlocks(text).forEach((b) => {
    if (b.type === "p") {
      el.appendChild(lineDiv(b.text));
      return;
    }
    if (b.type === "q") {
      // Quote kulla bullets / numbering / quote um irukkalaam
      const q = document.createElement("blockquote");
      fillBlocks(q, b.items.join("\n"));
      el.appendChild(q);
      return;
    }
    const list = document.createElement(b.type);
    b.items.forEach((item) => {
      const li = document.createElement("li");
      if (item) inlineDom(parseInline(item), li);
      else li.appendChild(document.createElement("br"));
      list.appendChild(li);
    });
    el.appendChild(list);
  });
};

// ─── Links ───
const URL_RE = /(https?:\/\/[^\s<]+|www\.[^\s<]+)/gi;
// tint = font colour kulla irukra link — andha colour laye
const linkCls = (mine, tint) => `break-all underline underline-offset-2 ${tint ? "" : mine ? "text-white hover:text-green-100" : "text-blue-700 hover:text-blue-800"}`;
const linkify = (text, mine, keyBase, tint) =>
  String(text)
    .split(URL_RE)
    .map((part, i) => {
      if (i % 2 === 0) return part;
      const trail = (part.match(/[.,!?;:)\]]+$/) || [""])[0];
      const url = trail ? part.slice(0, -trail.length) : part;
      const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      return (
        <React.Fragment key={`${keyBase}-${i}`}>
          <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls(mine, tint)}>
            {url}
          </a>
          {trail}
        </React.Fragment>
      );
    });

const INLINE_CLS = { b: "font-bold", i: "italic", u: "underline underline-offset-2", s: "line-through" };
// inLink = link kulla — URL ah thirumba link aakkaadhu (<a> kulla <a> varakoodadhu)
const renderInline = (nodes, mine, key = "n", tint = false, inLink = false) =>
  nodes.map((n, i) => {
    const k = `${key}-${i}`;
    if (n.t === "text") return <React.Fragment key={k}>{inLink ? n.s : linkify(n.s, mine, k, tint)}</React.Fragment>;
    if (n.t === "code") {
      return (
        <code key={k} className={`rounded px-1 py-0.5 font-mono text-[12.5px] ${mine ? "bg-green-800/60 text-white" : "bg-gray-100 text-rose-700"}`}>
          {n.children[0]?.s}
        </code>
      );
    }
    if (n.t === "a") {
      if (inLink) return <React.Fragment key={k}>{renderInline(n.children, mine, k, tint, true)}</React.Fragment>;
      return (
        <a key={k} href={n.href} target="_blank" rel="noopener noreferrer" className={linkCls(mine, tint)}>
          {renderInline(n.children, mine, k, tint, true)}
        </a>
      );
    }
    if (n.t === "h") {
      const c = HL[n.color];
      if (!c) return <React.Fragment key={k}>{renderInline(n.children, mine, k, tint, inLink)}</React.Fragment>;
      return (
        <mark key={k} style={{ backgroundColor: c.hex, color: AUTO_TEXT }} className="rounded-sm px-0.5">
          {renderInline(n.children, false, k, tint, inLink)}
        </mark>
      );
    }
    if (n.t === "c") {
      const c = FC[n.color];
      if (!c) return <React.Fragment key={k}>{renderInline(n.children, mine, k, tint, inLink)}</React.Fragment>;
      return (
        <span key={k} style={{ color: mine ? c.mine : c.hex }}>
          {renderInline(n.children, mine, k, true, inLink)}
        </span>
      );
    }
    if (n.t === "z") {
      return (
        <span key={k} className={SZ[n.color]?.cls || ""}>
          {renderInline(n.children, mine, k, tint, inLink)}
        </span>
      );
    }
    const Tag = n.t === "b" ? "strong" : n.t === "i" ? "em" : n.t === "s" ? "s" : "u";
    return (
      <Tag key={k} className={INLINE_CLS[n.t]}>
        {renderInline(n.children, mine, k, tint, inLink)}
      </Tag>
    );
  });

// ═══ Save aana message ah formatting oda kaattum ═══
const renderBlocks = (text, mine, key = "b") =>
  parseBlocks(text).map((b, i) => {
    const k = `${key}${i}`;
    if (b.type === "p") {
      return (
        <p key={k} className="min-h-[1.25rem] whitespace-pre-wrap">
          {b.text ? renderInline(parseInline(b.text), mine, `p${k}`) : "\u00a0"}
        </p>
      );
    }
    if (b.type === "q") {
      // Quote kulla bullets / numbering / quote um
      return (
        <blockquote key={k} className={`my-1 border-l-4 py-0.5 pl-3 ${mine ? "border-green-300 text-green-50" : "border-gray-300 text-gray-600"}`}>
          {renderBlocks(b.items.join("\n"), mine, `q${k}-`)}
        </blockquote>
      );
    }
    const List = b.type;
    return (
      <List key={k} className={`my-1 space-y-0.5 pl-5 ${b.type === "ul" ? "list-disc" : "list-decimal"} ${mine ? "marker:text-green-100" : "marker:text-gray-400"}`}>
        {b.items.map((item, j) => (
          <li key={j} className="whitespace-pre-wrap pl-0.5">
            {renderInline(parseInline(item), mine, `l${k}-${j}`)}
          </li>
        ))}
      </List>
    );
  });

export const RichText = ({ text, mine = false, className = "" }) => {
  if (!text) return null;
  return <div className={`break-words text-sm ${className}`}>{renderBlocks(text, mine)}</div>;
};

// ═══ Emoji popup ═══
const EMOJI_GROUPS = [
  { key: "smileys", label: "Smileys", icon: "😀", list: "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😋 😛 😜 🤪 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 😱 😨 😰 😥 🤗 🤔 🤭 🤫 😶 😐 😑 😬 🙄 😯 😮 😲 🥱 😴 🤤 😪 😵 🤐 🤒 🤕 🤧 😷" },
  { key: "hands", label: "Hands", icon: "👍", list: "👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 🤝 🙏 👏 🙌 👐 🤲 💪 ✍️ 🫡 🫶" },
  { key: "hearts", label: "Hearts & symbols", icon: "❤️", list: "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💯 ✅ ☑️ ✔️ ❌ ❗ ❓ ⚠️ 🚫 ⭐ 🌟 ✨ 🔥 💥 🎉 🎊 🎯 📌 📍 🔔 💡 ⏰ ⏳ 🆗 🆕 🔝 ➡️ ⬅️ ⬆️ ⬇️ 🔄" },
  { key: "travel", label: "Travel", icon: "✈️", list: "✈️ 🛫 🛬 🚆 🚄 🚌 🚐 🚗 🚕 🛺 🚢 ⛴️ 🏨 🏝️ 🏖️ 🏔️ ⛰️ 🗻 🏕️ 🗺️ 🧳 🎒 🛂 🛃 🎫 🎟️ 🕌 🛕 ⛪ 🏰 🌅 🌄 🌇 🌊 🌴 🌧️ ☀️ ⛅ ❄️" },
  { key: "work", label: "Work", icon: "💼", list: "💼 📁 📂 📄 📃 📑 📝 📋 📎 🖇️ 📊 📈 📉 🗓️ 📅 📆 ☎️ 📞 📱 💻 🖨️ 📧 📨 📩 💬 🗨️ 💰 💵 💳 🧾 🏦 🔑 🔒 🔓 🛠️ ⚙️ 📦 🚚" },
  { key: "food", label: "Food", icon: "🍛", list: "☕ 🍵 🥤 🍛 🍚 🍲 🥘 🍜 🍝 🍕 🍔 🍟 🌮 🥗 🍱 🍰 🎂 🍫 🍦 🍎 🍌 🍉 🥭 🍇 🥥" },
].map((g) => ({ ...g, emojis: g.list.split(" ") }));

const RECENT_KEY = "gv-emoji-recent";
const readRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 16);
  } catch {
    return [];
  }
};
const pushRecent = (e) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([e, ...readRecent().filter((x) => x !== e)].slice(0, 16)));
  } catch {
    // storage illana paravaillai
  }
};

// Anchor button pakkathula fixed ah — scroll box kulla irundhaalum cut aagaadhu
const usePopPosition = (anchorRef, open, width, height) => {
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    if (!open || !anchorRef.current) return undefined;
    const place = () => {
      const r = anchorRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(width, vw - 16);
      const left = Math.min(Math.max(8, r.right - w), vw - w - 8);
      const above = r.top - height - 8 >= 8 || r.top > vh - r.bottom;
      const top = above ? Math.max(8, r.top - height - 6) : Math.min(vh - height - 8, r.bottom + 6);
      setPos({ left, top, width: w });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchorRef, open, width, height]);
  return pos;
};

const useOutsideClose = (open, refs, onClose) => {
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => {
      if (refs.some((r) => r.current && r.current.contains(e.target))) return;
      onClose();
    };
    const key = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
    };
  }, [open, refs, onClose]);
};

export const EmojiPicker = ({ anchorRef, open, onClose, onPick }) => {
  const boxRef = useRef(null);
  const [group, setGroup] = useState("recent");
  const [recent, setRecent] = useState(readRecent);
  const pos = usePopPosition(anchorRef, open, 320, 300);
  useOutsideClose(open, [boxRef, anchorRef], onClose);
  useEffect(() => {
    if (open) {
      const r = readRecent();
      setRecent(r);
      setGroup(r.length ? "recent" : "smileys");
    }
  }, [open]);
  if (!open || !pos) return null;
  const tabs = [...(recent.length ? [{ key: "recent", label: "Recent", icon: "🕘", emojis: recent }] : []), ...EMOJI_GROUPS];
  const cur = tabs.find((t) => t.key === group) || tabs[0];
  const pick = (e) => {
    pushRecent(e);
    onPick(e);
  };
  return createPortal(
    <div
      ref={boxRef}
      role="dialog"
      aria-label="Choose an emoji"
      style={{ position: "fixed", left: pos.left, top: pos.top, width: pos.width, height: 300, zIndex: 100001 }}
      className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
    >
      <div className="flex gap-0.5 border-b border-gray-100 bg-gray-50 px-1.5 py-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-pressed={t.key === cur.key}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setGroup(t.key)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg transition ${t.key === cur.key ? "bg-white shadow-sm ring-1 ring-gray-200" : "opacity-60 hover:opacity-100"}`}
          >
            {t.icon}
          </button>
        ))}
      </div>
      <p className="px-3 pb-1 pt-2 text-xs font-semibold text-gray-500">{cur.label}</p>
      <div className="grid flex-1 grid-cols-8 content-start gap-0.5 overflow-y-auto px-2 pb-2">
        {cur.emojis.map((e) => (
          <button
            key={e}
            type="button"
            onMouseDown={(ev) => ev.preventDefault()}
            onClick={() => pick(e)}
            aria-label={`Insert ${e}`}
            className="flex h-9 items-center justify-center rounded-lg text-xl hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {e}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
};


// ═══ Toolbar ═══
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const SEND_HINT = isMac ? "⌘+Enter to send" : "Ctrl+Enter to send";
const MOD = isMac ? "⌘" : "Ctrl+";

// Mellisaa line icons (Teams maadhiri)
const Ico = ({ children, bold = false }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={bold ? 2.6 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const ICONS = {
  bold: (
    <Ico bold>
      <path d="M7.5 5h5.5a3.5 3.5 0 0 1 0 7H7.5zM7.5 12h6.5a3.5 3.5 0 0 1 0 7H7.5z" />
    </Ico>
  ),
  italic: (
    <Ico>
      <path d="M18 5h-7M13 19H6M14.5 5 9.5 19" />
    </Ico>
  ),
  underline: (
    <Ico>
      <path d="M7 4.5v6a5 5 0 0 0 10 0v-6M5 20h14" />
    </Ico>
  ),
  strikeThrough: (
    <Ico>
      <path d="M16 7a4 4 0 0 0-4-2.5c-2.4 0-4 1.3-4 3.1 0 1.2.7 2.1 2 2.6M4 12h16M8.2 16.5c.7 1.8 2.2 3 3.8 3 2.4 0 4-1.4 4-3.2 0-.8-.2-1.4-.7-1.9" />
    </Ico>
  ),
  insertUnorderedList: (
    <Ico>
      <path d="M10 6.5h10M10 12h10M10 17.5h10" />
      <circle cx="5" cy="6.5" r="1" fill="currentColor" />
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="5" cy="17.5" r="1" fill="currentColor" />
    </Ico>
  ),
  insertOrderedList: (
    <Ico>
      <path d="M10.5 6.5H20M10.5 12H20M10.5 17.5H20M4.5 4.5h1v4M4 8.5h2.5M4 13c.2-.6.7-1 1.3-1 .7 0 1.2.5 1.2 1.1 0 .9-2.5 1.5-2.5 3h2.5" />
    </Ico>
  ),
  highlight: (
    <Ico>
      <path d="m9 11-4.5 4.5v2.5h4l4.5-4.5M9 11l6-6 4 4-6 6M9 11l4 4" />
    </Ico>
  ),
  size: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m2.5 19 3.5-9 3.5 9M3.8 16h4.4M11 19l5-13 5 13M12.8 14.5h6.4" />
    </svg>
  ),
  quote: (
    <Ico>
      <path d="M9.5 7.5c-3 .6-4.5 2.8-4.5 6v3h4.5v-4.5H6.8M18.5 7.5c-3 .6-4.5 2.8-4.5 6v3h4.5v-4.5h-2.7" />
    </Ico>
  ),
  link: (
    <Ico>
      <path d="M10 8H7.5a4 4 0 0 0 0 8H10M14 8h2.5a4 4 0 0 1 0 8H14M8.5 12h7" />
    </Ico>
  ),
  code: (
    <Ico>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="m10 9.5-2.5 2.5 2.5 2.5M14 9.5l2.5 2.5-2.5 2.5" />
    </Ico>
  ),
  removeFormat: (
    <Ico>
      <path d="M5 6.5V5h11v1.5M10.5 5 8 19M14 13.5l5.5 5.5M19.5 13.5 14 19" />
    </Ico>
  ),
  emoji: (
    <Ico>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2" />
      <path d="M9.2 9.8h.01M14.8 9.8h.01" strokeWidth="2.6" />
    </Ico>
  ),
  more: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <circle cx="5.5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="18.5" cy="12" r="1.4" />
    </svg>
  ),
};
const FontColorIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m7.5 15 4.5-11 4.5 11M9.2 11h5.6" />
  </svg>
);

const LABEL = {
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikeThrough: "Strikethrough",
  insertUnorderedList: "Bullets",
  insertOrderedList: "Numbering",
  highlight: "Text highlight colour",
  color: "Font colour",
  size: "Font size",
  quote: "Quote",
  link: "Link",
  code: "Code",
  removeFormat: "Clear formatting",
};
const KEYS = { bold: "B", italic: "I", underline: "U", link: "K" };
const EXEC = new Set(["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList", "removeFormat"]);

// Toolbar groups — eppovum oru line la. Idam pathalana HIDE_ORDER padi kadaisi buttons maraiyum (⋯ menu la irukkum)
const TOOLBAR = [
  ["bold", "italic", "underline", "strikeThrough"],
  ["insertUnorderedList", "insertOrderedList"],
  ["highlight", "color", "size"],
  ["quote", "link", "code"],
  ["emoji", "more"],
];
const HIDE_ORDER = ["code", "link", "quote", "size", "insertOrderedList", "strikeThrough", "insertUnorderedList", "color", "underline"];
// ⋯ More formatting options (Outlook maadhiri) — ellaame
const MENU = ["bold", "italic", "underline", "strikeThrough", "highlight", "color", "size", "sep", "insertUnorderedList", "insertOrderedList", "quote", "link", "code", "sep", "removeFormat"];

const closestIn = (node, test, root) => {
  let n = node && node.nodeType === 3 ? node.parentNode : node;
  while (n && n !== root && n.nodeType === 1) {
    if (test(n)) return n;
    n = n.parentNode;
  }
  return null;
};
const colorAt = (node, kind, root) => {
  const el = closestIn(node, (n) => (kind === "h" ? keyOf(HIGHLIGHTS, n.style?.backgroundColor) : keyOf(FONT_COLORS, n.style?.color || n.getAttribute?.("color"))), root);
  if (!el) return null;
  return { el, key: kind === "h" ? keyOf(HIGHLIGHTS, el.style?.backgroundColor) : keyOf(FONT_COLORS, el.style?.color || el.getAttribute?.("color")) };
};
const unwrap = (el) => {
  const parent = el.parentNode;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  el.remove();
};
const caretAt = (node, offset) => {
  const sel = window.getSelection();
  const r = document.createRange();
  r.setStart(node, offset);
  r.collapse(true);
  sel.removeAllRanges();
  sel.addRange(r);
};

// Select pannaama cursor mattum irundhaa: adhukku apram type panradhu andha formatting illaama varanum.
// Element ah cursor la rendaa pirichu, naduvula cursor vaikkurom.
const splitOut = (el, root) => {
  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const r = sel.getRangeAt(0);
  const tail = document.createRange();
  tail.setStart(r.startContainer, r.startOffset);
  tail.setEndAfter(el);
  const rest = tail.extractContents();
  const gap = document.createTextNode("\u200b");
  el.after(gap);
  gap.after(rest);
  root.querySelectorAll("span, font, code, a").forEach((x) => {
    if (!plain(x.textContent)) x.remove();
  });
  caretAt(gap, 1);
};

// Text box la URL type / paste pannaa udane blue link aagum.
// typing = true na, cursor URL kadaisi la irundhaa (innum type panraanga) link aakkaadhu.
const LINK_RE = /(https?:\/\/[^\s<]+|www\.[^\s<]+)/i;
const autoLink = (root, typing) => {
  const sel = window.getSelection();
  let caretNode = sel.rangeCount ? sel.anchorNode : null;
  let caretOff = sel.rangeCount ? sel.anchorOffset : 0;
  let moved = false;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (closestIn(node, (n) => n.tagName === "A" || n.tagName === "CODE", root)) return;
    let cur = node;
    while (cur) {
      const m = LINK_RE.exec(cur.nodeValue);
      if (!m) break;
      let url = m[0];
      const trail = (url.match(/[.,!?;:)\]]+$/) || [""])[0];
      if (trail) url = url.slice(0, -trail.length);
      const start = m.index;
      const end = start + url.length;
      if (typing && cur === caretNode && caretOff === end && end === cur.nodeValue.length) break; // innum type panraanga
      const mid = cur.splitText(start);
      const after = mid.splitText(url.length);
      const a = document.createElement("a");
      a.setAttribute("href", /^https?:\/\//i.test(url) ? url : `https://${url}`);
      mid.replaceWith(a);
      a.appendChild(mid);
      if (cur === caretNode && caretOff > start) {
        moved = true;
        if (caretOff >= end) {
          caretNode = after;
          caretOff -= end;
        } else {
          caretNode = mid;
          caretOff -= start;
        }
      }
      cur = after;
    }
  });
  if (moved && caretNode) caretAt(caretNode, caretOff);
};

// Popover — anchor button pakkathula fixed ah (scroll box kulla irundhaalum cut aagaadhu)
const Pop = ({ anchorRef, open, onClose, width, height, label, children, className = "" }) => {
  const boxRef = useRef(null);
  const pos = usePopPosition(anchorRef, open, width, height);
  useOutsideClose(open, [boxRef, anchorRef], onClose);
  if (!open || !pos) return null;
  return createPortal(
    <div
      ref={boxRef}
      role="dialog"
      aria-label={label}
      style={{ position: "fixed", left: pos.left, top: pos.top, width: pos.width, maxHeight: height, zIndex: 100001 }}
      className={`overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl ${className}`}
    >
      {children}
    </div>,
    document.body,
  );
};

// Colour list
const Swatches = ({ kind, value, onPick }) => {
  const isHl = kind === "h";
  const list = isHl ? HIGHLIGHTS : FONT_COLORS;
  return (
    <>
      <div className="grid grid-cols-6 gap-1.5">
        {list.map((c) => (
          <button
            key={c.key}
            type="button"
            title={c.label}
            aria-label={c.label}
            aria-pressed={c.key === value}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(c.key)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset transition hover:scale-110 ${c.key === value ? "ring-2 ring-blue-500" : "ring-black/10"}`}
            style={{ backgroundColor: isHl ? c.hex : "#fff" }}
          >
            {!isHl && <span className="text-base font-bold" style={{ color: c.hex }}>A</span>}
          </button>
        ))}
      </div>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onPick("")}
        className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded border border-gray-300 bg-white text-xs text-gray-500" aria-hidden="true">
          {isHl ? "⌀" : "A"}
        </span>
        {isHl ? "No highlight" : "Automatic"}
      </button>
    </>
  );
};

// Font size list
const SizeList = ({ value, onPick }) => (
  <div className="flex flex-col">
    {SIZES.map((z) => (
      <button
        key={z.key}
        type="button"
        aria-pressed={z.key === (value || "normal")}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onPick(z.key)}
        className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-left hover:bg-gray-100 ${z.key === (value || "normal") ? "bg-blue-50 text-blue-800" : "text-gray-800"}`}
      >
        <span className={z.cls || "text-sm"}>{z.label}</span>
        {z.key === (value || "normal") && <span className="text-xs text-blue-600">✓</span>}
      </button>
    ))}
  </div>
);

const EDITOR_STYLE_ID = "gv-chat-editor-style";
const EDITOR_CSS = `
[data-gv-editor] a{color:#1d4ed8;text-decoration:underline;text-underline-offset:2px;cursor:text}
[data-gv-editor] [style^="color"] a,[data-gv-editor] [style*=" color"] a,[data-gv-editor] font[color] a{color:inherit}
[data-gv-editor] blockquote{margin:4px 0;border-left:4px solid #d1d5db;padding-left:12px;color:#4b5563}
[data-gv-editor] code{border-radius:4px;background:#f3f4f6;padding:0 4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;color:#be123c}
[data-gv-editor] ul{list-style:disc;padding-left:20px}
[data-gv-editor] ol{list-style:decimal;padding-left:20px}
`;
const useEditorStyle = () => {
  useEffect(() => {
    if (document.getElementById(EDITOR_STYLE_ID)) return;
    const st = document.createElement("style");
    st.id = EDITOR_STYLE_ID;
    st.textContent = EDITOR_CSS;
    document.head.appendChild(st);
  }, []);
};

const btnCls = (on) =>
  `flex h-8 min-w-[2rem] items-center justify-center rounded-md px-1 transition disabled:cursor-not-allowed ${on ? "bg-blue-100 text-blue-700" : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"}`;

// Highlight / Font colour — click = kadaisiya colour (already irundhaa eduthudum), ▾ = colour list
const ColorButton = ({ kind, value, active, onApply, onPick, disabled }) => {
  const caretRef = useRef(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const isHl = kind === "h";
  const cur = (isHl ? HL : FC)[value] || (isHl ? HIGHLIGHTS : FONT_COLORS)[0];
  const name = isHl ? "Highlight" : "Font colour";
  return (
    <span className={`inline-flex items-stretch rounded-md ${open ? "bg-gray-100" : ""}`}>
      <button
        type="button"
        title={active ? `Remove ${name.toLowerCase()}` : `${name}: ${cur.label}`}
        aria-label={`${name} ${cur.label}`}
        aria-pressed={!!active}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onApply(cur.key)}
        className={`flex h-8 w-7 flex-col items-center justify-center rounded-l-md transition disabled:cursor-not-allowed ${active ? "bg-blue-100 text-blue-700" : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"}`}
      >
        <span className="-mb-0.5">{isHl ? ICONS.highlight : <FontColorIcon />}</span>
        <span className="h-[3px] w-4 rounded-full" style={{ backgroundColor: cur.hex }} aria-hidden="true" />
      </button>
      <button
        ref={caretRef}
        type="button"
        title={`More ${name.toLowerCase()} colours`}
        aria-label={`Choose ${name.toLowerCase()}`}
        aria-expanded={open}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 w-3.5 items-center justify-center rounded-r-md text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed"
      >
        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <Pop anchorRef={caretRef} open={open} onClose={close} width={232} height={140} label={name} className="p-3">
        <p className="mb-2 text-xs font-semibold text-gray-500">{name}</p>
        <Swatches
          kind={kind}
          value={cur.key}
          onPick={(key) => {
            onPick(key);
            setOpen(false);
          }}
        />
      </Pop>
    </span>
  );
};

// Link popover — address (+ text, select pannaama irundhaa)
const LinkPop = ({ anchorRef, open, onClose, current, needText, onSave, onRemove }) => {
  const [href, setHref] = useState("");
  const [text, setText] = useState("");
  const inputRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    setHref(current || "");
    setText("");
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [open, current]);
  const save = () => {
    if (!href.trim()) return;
    onSave(href, text);
  };
  const keyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      save();
    }
  };
  const field = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";
  return (
    <Pop anchorRef={anchorRef} open={open} onClose={onClose} width={300} height={needText ? 240 : 190} label="Insert link" className="p-3">
      <p className="mb-2 text-sm font-semibold text-gray-900">{current ? "Edit link" : "Insert link"}</p>
      {needText && (
        <label className="mb-2 block text-xs font-semibold text-gray-500">
          Text to display
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={keyDown} placeholder="e.g. Booking details" className={`${field} mt-1 font-normal text-gray-900`} />
        </label>
      )}
      <label className="block text-xs font-semibold text-gray-500">
        Address
        <input ref={inputRef} value={href} onChange={(e) => setHref(e.target.value)} onKeyDown={keyDown} placeholder="https://…" className={`${field} mt-1 font-normal text-gray-900`} />
      </label>
      <div className="mt-3 flex items-center gap-2">
        {current && (
          <button type="button" onClick={onRemove} className="mr-auto text-sm font-semibold text-red-600 hover:underline">
            Remove link
          </button>
        )}
        <button type="button" onClick={onClose} className="ml-auto rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100">
          Cancel
        </button>
        <button type="button" onClick={save} disabled={!href.trim()} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {current ? "Update" : "Insert"}
        </button>
      </div>
    </Pop>
  );
};

// ═══ Editor ═══
// value / onChange — markers oda text. value "" aanaa editor clear aagum.
export const RichEditor = forwardRef(function RichEditor(
  { value = "", onChange, onSubmit, placeholder = "Write a reply…", disabled = false, autoFocus = false, label = "Reply message", maxLength = 2000, compact = false, className = "" },
  ref,
) {
  const elRef = useRef(null);
  const btnRefs = useRef({});
  const lastSent = useRef(null);
  const savedRange = useRef(null);
  const [empty, setEmpty] = useState(!value);
  const [active, setActive] = useState({});
  const [len, setLen] = useState(String(value || "").length);
  const [hlColor, setHlColor] = useState("yellow");
  const [fontColor, setFontColor] = useState("red");
  const [pop, setPop] = useState(""); // emoji | size | link | more
  const [linkAnchor, setLinkAnchor] = useState("link");
  const [menuSub, setMenuSub] = useState(""); // ⋯ menu la thirandha colour / size list
  const barRef = useRef(null);
  const [hideN, setHideN] = useState(0); // idam pathalana evvalavu buttons maraikkanum
  const hidden = HIDE_ORDER.slice(0, hideN);
  useEditorStyle();

  // Toolbar oru line la adangalana, oru oru button ah ⋯ menu kulla anuppu
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (bar && bar.scrollWidth > bar.clientWidth + 1 && hideN < HIDE_ORDER.length) setHideN((n) => n + 1);
  });
  // Box agalam maarinaa (window resize / edit open) thirumba ellaa buttons um try pannu
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof ResizeObserver === "undefined") return undefined;
    let w = bar.clientWidth;
    const ro = new ResizeObserver(() => {
      if (bar.clientWidth !== w) {
        w = bar.clientWidth;
        setHideN(0);
      }
    });
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  const anchor = (k) => {
    if (!btnRefs.current[k]) btnRefs.current[k] = { current: null };
    return btnRefs.current[k];
  };
  const closePop = useCallback(() => {
    setPop("");
    setMenuSub("");
  }, []);

  const emit = useCallback(() => {
    const el = elRef.current;
    if (!el) return;
    const text = serialize(el);
    lastSent.current = text;
    setEmpty(!text && !el.querySelector("li, blockquote"));
    setLen(text.length);
    onChange?.(text);
  }, [onChange]);

  // Veliya irundhu value maarinaa (Send apram "" / edit start) editor ah update
  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el || value === lastSent.current) return;
    fillEditor(el, value);
    autoLink(el, false); // edit pannumbodhu pazhaya message la irukra link um blue
    lastSent.current = value;
    if (!value) setActive({}); // Send apram toolbar buttons reset
    setEmpty(!value);
    setLen(String(value || "").length);
  }, [value]);

  useEffect(() => {
    try {
      document.execCommand("styleWithCSS", false, false); // <b> <i> tags — span style illa
    } catch {
      // pazhaya browser
    }
    if (autoFocus && elRef.current) {
      const el = elRef.current;
      el.focus();
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
  }, [autoFocus]);

  const inside = (node) => !!node && !!elRef.current && elRef.current.contains(node);

  const refreshActive = useCallback(() => {
    const sel = window.getSelection();
    const root = elRef.current;
    if (!sel || !sel.rangeCount || !root || !root.contains(sel.anchorNode)) return;
    savedRange.current = sel.getRangeAt(0).cloneRange();
    const next = {};
    ["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList"].forEach((c) => {
      try {
        next[c] = document.queryCommandState(c);
      } catch {
        next[c] = false;
      }
    });
    const at = sel.anchorNode;
    next.quote = !!closestIn(at, (n) => n.tagName === "BLOCKQUOTE", root);
    next.code = !!closestIn(at, (n) => n.tagName === "CODE", root);
    const a = closestIn(at, (n) => n.tagName === "A", root);
    next.link = !!a;
    next.href = a?.getAttribute("href") || "";
    const f = closestIn(at, (n) => n.tagName === "FONT" && n.hasAttribute("size"), root);
    next.size = f ? sizeKeyOf(f.getAttribute("size")) : "";
    next.h = colorAt(at, "h", root)?.key || "";
    next.c = colorAt(at, "c", root)?.key || "";
    setActive(next);
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshActive);
    return () => document.removeEventListener("selectionchange", refreshActive);
  }, [refreshActive]);

  const restore = () => {
    const el = elRef.current;
    el.focus();
    const sel = window.getSelection();
    if (savedRange.current && inside(savedRange.current.startContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    } else {
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      sel.removeAllRanges();
      sel.addRange(r);
    }
  };

  const done = () => {
    emit();
    refreshActive();
  };

  const run = (cmd) => {
    if (disabled) return;
    restore();
    document.execCommand(cmd, false, null);
    done();
  };

  // key "" = No highlight / Automatic. toggle = main button: already irundhaa eduthudum (Bold maadhiri on / off)
  const applyColor = (kind, pick, toggle = false) => {
    if (disabled) return;
    restore();
    const root = elRef.current;
    const sel = window.getSelection();
    const cur = colorAt(sel.anchorNode, kind, root);
    const key = toggle && cur ? "" : pick;
    if (!key && sel.isCollapsed) {
      if (cur) splitOut(cur.el, root);
      done();
      return;
    }
    try {
      document.execCommand("styleWithCSS", false, true);
      if (kind === "h") document.execCommand("hiliteColor", false, key ? HL[key].hex : "transparent");
      else document.execCommand("foreColor", false, key ? FC[key].hex : AUTO_TEXT);
    } finally {
      document.execCommand("styleWithCSS", false, false);
    }
    if (key) (kind === "h" ? setHlColor : setFontColor)(key);
    done();
  };

  const applySize = (key) => {
    if (disabled) return;
    restore();
    const root = elRef.current;
    const sel = window.getSelection();
    if (key === "normal" && sel.isCollapsed) {
      const f = closestIn(sel.anchorNode, (n) => n.tagName === "FONT" && n.hasAttribute("size"), root);
      if (f) splitOut(f, root);
      done();
      return;
    }
    document.execCommand("fontSize", false, SZ[key]?.font || "3");
    // Normal = size illa
    root.querySelectorAll('font[size="3"]').forEach((f) => {
      if (f.attributes.length === 1) unwrap(f);
      else f.removeAttribute("size");
    });
    done();
  };

  const toggleQuote = () => {
    if (disabled) return;
    restore();
    const root = elRef.current;
    const bq = closestIn(window.getSelection().anchorNode, (n) => n.tagName === "BLOCKQUOTE", root);
    if (bq) unwrap(bq);
    else document.execCommand("formatBlock", false, "blockquote");
    done();
  };

  const toggleCode = () => {
    if (disabled) return;
    restore();
    const root = elRef.current;
    const sel = window.getSelection();
    const code = closestIn(sel.anchorNode, (n) => n.tagName === "CODE", root);
    if (code) {
      if (sel.isCollapsed) splitOut(code, root);
      else unwrap(code);
      done();
      return;
    }
    const r = sel.getRangeAt(0);
    const el = document.createElement("code");
    if (sel.isCollapsed) {
      el.textContent = "\u200b";
      r.insertNode(el);
      caretAt(el.firstChild, 1);
    } else {
      el.textContent = plain(r.toString()).replace(/\n/g, " ");
      r.deleteContents();
      r.insertNode(el);
      const after = document.createTextNode("\u200b");
      el.after(after);
      caretAt(after, 1);
    }
    done();
  };

  const openLink = (from) => {
    if (disabled) return;
    setLinkAnchor(from);
    setMenuSub("");
    setPop("link");
  };

  const saveLink = (raw, text) => {
    const href = cleanHref(raw);
    if (!href) return;
    restore();
    const root = elRef.current;
    const sel = window.getSelection();
    const a0 = closestIn(sel.anchorNode, (n) => n.tagName === "A", root);
    if (a0) {
      a0.setAttribute("href", href);
    } else if (sel.isCollapsed) {
      const a = document.createElement("a");
      a.setAttribute("href", href);
      a.textContent = text.trim() || href;
      sel.getRangeAt(0).insertNode(a);
      const after = document.createTextNode("\u200b");
      a.after(after);
      caretAt(after, 1);
    } else {
      document.execCommand("createLink", false, href);
    }
    setPop("");
    done();
  };

  const removeLink = () => {
    restore();
    const root = elRef.current;
    const a = closestIn(window.getSelection().anchorNode, (n) => n.tagName === "A", root);
    if (a) unwrap(a);
    setPop("");
    done();
  };

  const insertText = (t) => {
    if (disabled) return;
    restore();
    document.execCommand("insertText", false, t);
    emit();
  };

  useImperativeHandle(ref, () => ({
    focus: () => elRef.current?.focus(),
    clear: () => {
      if (elRef.current) fillEditor(elRef.current, "");
      emit();
    },
    insertText,
  }));

  const doTool = (k, from = k) => {
    if (EXEC.has(k)) return run(k);
    if (k === "quote") return toggleQuote();
    if (k === "code") return toggleCode();
    if (k === "link") return openLink(from);
    return undefined;
  };

  const onKeyDown = (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === "Enter" && mod) {
      e.preventDefault();
      onSubmit?.();
      return;
    }
    // Quote la kaali line la Enter → quote la irundhu veliya (bullets maadhiri)
    if (e.key === "Enter" && !e.shiftKey) {
      const root = elRef.current;
      const sel = window.getSelection();
      const bq = sel.isCollapsed && closestIn(sel.anchorNode, (n) => n.tagName === "BLOCKQUOTE", root);
      if (bq) {
        const line = closestIn(sel.anchorNode, (n) => n.tagName === "DIV" || n.tagName === "P" || n === bq, root) || bq;
        if (!plain(line.textContent).trim()) {
          e.preventDefault();
          let last = bq;
          while (last.nextSibling && last.nextSibling.nodeType === 1 && last.nextSibling.tagName === "BLOCKQUOTE") last = last.nextSibling;
          if (line === bq) bq.remove();
          else line.remove();
          if (bq.isConnected && !plain(bq.textContent).trim() && !bq.querySelector("br + br")) bq.remove();
          const div = document.createElement("div");
          div.appendChild(document.createElement("br"));
          if (last.isConnected) last.after(div);
          else root.appendChild(div);
          caretAt(div, 0);
          done();
          return;
        }
      }
    }
    if (mod && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openLink(hidden.includes("link") ? "more" : "link");
      return;
    }
    // Google Tasks / Outlook maadhiri: line start la "- " → bullet, "1. " → numbering, "> " → quote
    if (e.key === " ") {
      const sel = window.getSelection();
      if (!sel.rangeCount || !sel.isCollapsed) return;
      const node = sel.anchorNode;
      if (!node || node.nodeType !== 3) return;
      const before = node.nodeValue.slice(0, sel.anchorOffset);
      const parent = node.parentNode;
      const atLineStart = !node.previousSibling && (parent === elRef.current || parent.tagName === "DIV" || parent.tagName === "P");
      if (!atLineStart || parent.closest?.("li, blockquote")) return;
      const cmd = before === "-" || before === "*" || before === "•" ? "insertUnorderedList" : before === "1." ? "insertOrderedList" : before === ">" ? "quote" : null;
      if (!cmd) return;
      e.preventDefault();
      const r = document.createRange();
      r.setStart(node, 0);
      r.setEnd(node, sel.anchorOffset);
      sel.removeAllRanges();
      sel.addRange(r);
      document.execCommand("delete", false, null);
      if (cmd === "quote") document.execCommand("formatBlock", false, "blockquote");
      else document.execCommand(cmd, false, null);
      done();
    }
  };

  // Space / Enter apram munnaadi type panna URL blue link aagum
  const onInput = (e) => {
    const type = e.nativeEvent?.inputType || "";
    if ((type === "insertText" && /\s/.test(e.nativeEvent.data || "")) || type === "insertParagraph" || type === "insertLineBreak") {
      autoLink(elRef.current, true);
    }
    emit();
  };

  // Paste — vera idathu font / colour varaadhu, text mattum (link irundhaa blue)
  const onPaste = (e) => {
    e.preventDefault();
    const t = e.clipboardData?.getData("text/plain") || "";
    if (t) document.execCommand("insertText", false, t);
    autoLink(elRef.current, false);
    emit();
  };

  const over = len > maxLength;
  const isOn = (k) => !!active[k];
  const tip = (k) => (KEYS[k] ? `${LABEL[k]} (${MOD}${KEYS[k]})` : LABEL[k]);

  const toolbarBtn = (k) => {
    if (k === "highlight" || k === "color") {
      const kind = k === "highlight" ? "h" : "c";
      return (
        <span key={k} className="inline-flex flex-shrink-0">
          <ColorButton
            kind={kind}
            value={kind === "h" ? hlColor : fontColor}
            active={active[kind]}
            onApply={(key) => applyColor(kind, key, true)}
            onPick={(key) => applyColor(kind, key)}
            disabled={disabled}
          />
        </span>
      );
    }
    const ref = anchor(k);
    const popKey = k === "size" ? "size" : k === "emoji" ? "emoji" : k === "more" ? "more" : "";
    const on = popKey ? pop === popKey : isOn(k) || (k === "size" && active.size && active.size !== "normal");
    return (
      <button
        key={k}
        ref={ref}
        type="button"
        title={k === "emoji" ? "Emoji" : k === "more" ? "More formatting options" : tip(k)}
        aria-label={k === "emoji" ? "Insert emoji" : k === "more" ? "More formatting options" : LABEL[k]}
        aria-pressed={popKey ? undefined : on}
        aria-expanded={popKey ? pop === popKey : undefined}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (popKey) {
            setMenuSub("");
            setPop(pop === popKey ? "" : popKey);
          } else doTool(k);
        }}
        className={`flex-shrink-0 ${btnCls(on)}`}
      >
        {ICONS[k]}
      </button>
    );
  };

  const menuRow = "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14px] transition";

  return (
    <div className={`rounded-xl border bg-white transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 ${over ? "border-red-400" : "border-gray-300"} ${disabled ? "opacity-60" : ""} ${className}`}>
      <div ref={barRef} role="toolbar" aria-label="Text formatting" className="flex flex-nowrap items-center gap-0.5 overflow-hidden border-b border-gray-100 px-2 py-1.5">
        {TOOLBAR.map((group) => group.filter((k) => !hidden.includes(k)))
          .filter((group) => group.length)
          .map((group, gi) => (
            <React.Fragment key={group[0]}>
              {gi > 0 && <span className="mx-1 h-5 w-px flex-shrink-0 bg-gray-200" aria-hidden="true" />}
              {group.map((k) => toolbarBtn(k))}
            </React.Fragment>
          ))}
      </div>

      <div className="relative">
        {empty && (
          <span className="pointer-events-none absolute left-3 top-2.5 select-none text-sm text-gray-400" aria-hidden="true">
            {placeholder}
          </span>
        )}
        <div
          ref={elRef}
          role="textbox"
          data-gv-editor=""
          aria-multiline="true"
          aria-label={label}
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={onInput}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={refreshActive}
          className={`overflow-y-auto break-words px-3 py-2.5 text-sm text-gray-900 outline-none ${compact ? "max-h-40 min-h-[3.5rem]" : "max-h-56 min-h-[4.5rem]"}`}
        />
      </div>
      {over && <p className="px-3 pb-2 text-xs font-semibold text-red-600">Too long — {len}/{maxLength} characters (formatting counts too).</p>}

      <EmojiPicker anchorRef={anchor("emoji")} open={pop === "emoji"} onClose={closePop} onPick={insertText} />

      <Pop anchorRef={anchor("size")} open={pop === "size"} onClose={closePop} width={190} height={190} label="Font size" className="p-1.5">
        <SizeList
          value={active.size}
          onPick={(key) => {
            applySize(key);
            setPop("");
          }}
        />
      </Pop>

      <LinkPop
        anchorRef={anchor(linkAnchor)}
        open={pop === "link"}
        onClose={closePop}
        current={active.href}
        needText={!active.link && !(savedRange.current && !savedRange.current.collapsed)}
        onSave={saveLink}
        onRemove={removeLink}
      />

      {/* ⋯ More formatting options — Outlook menu maadhiri */}
      <Pop anchorRef={anchor("more")} open={pop === "more"} onClose={closePop} width={280} height={460} label="More formatting options" className="p-1.5">
        <p className="px-3 pb-1.5 pt-2 text-[15px] font-semibold text-gray-900">More formatting options</p>
        {MENU.map((k, i) => {
          if (k === "sep") return <div key={`sep${i}`} className="mx-3 my-1 h-px bg-gray-100" aria-hidden="true" />;
          if (k === "highlight" || k === "color" || k === "size") {
            const isOpen = menuSub === k;
            const kind = k === "highlight" ? "h" : "c";
            const on = k === "size" ? active.size && active.size !== "normal" : active[kind];
            return (
              <div key={k}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setMenuSub(isOpen ? "" : k)}
                  className={`${menuRow} ${on ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-100"}`}
                >
                  <span className="flex w-5 flex-col items-center text-gray-600" aria-hidden="true">
                    {k === "size" ? ICONS.size : k === "highlight" ? ICONS.highlight : <FontColorIcon />}
                    {k !== "size" && <span className="-mt-0.5 h-[3px] w-4 rounded-full" style={{ backgroundColor: (k === "highlight" ? HL[hlColor] : FC[fontColor])?.hex }} />}
                  </span>
                  <span className="flex-1">{LABEL[k]}</span>
                  <svg viewBox="0 0 24 24" className={`h-4 w-4 text-gray-400 transition ${isOpen ? "rotate-90" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
                {isOpen && (
                  <div className="mx-2 mb-1 rounded-lg bg-gray-50 p-2.5">
                    {k === "size" ? (
                      <SizeList
                        value={active.size}
                        onPick={(key) => {
                          applySize(key);
                          closePop();
                        }}
                      />
                    ) : (
                      <Swatches
                        kind={kind}
                        value={kind === "h" ? hlColor : fontColor}
                        onPick={(key) => {
                          applyColor(kind, key);
                          closePop();
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          }
          const on = k !== "removeFormat" && isOn(k);
          return (
            <button
              key={k}
              type="button"
              aria-pressed={k === "removeFormat" ? undefined : on}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (k === "link") {
                  openLink("more");
                  return;
                }
                closePop();
                doTool(k);
              }}
              className={`${menuRow} ${on ? "bg-blue-50 text-blue-800" : "text-gray-800 hover:bg-gray-100"}`}
            >
              <span className={`flex w-5 justify-center ${on ? "text-blue-700" : "text-gray-600"}`}>{ICONS[k]}</span>
              <span className="flex-1">{LABEL[k]}</span>
              {KEYS[k] && <span className="text-xs text-gray-400">{MOD}{KEYS[k]}</span>}
            </button>
          );
        })}
      </Pop>
    </div>
  );
});

// ═══ Reactions ═══
export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏", "✅"];

// [{ emoji, by:{type,id,name} }] → [{ emoji, count, mine, names }]
export const groupReactions = (list = [], isMineFn) => {
  const map = new Map();
  (list || []).forEach((r) => {
    if (!r?.emoji) return;
    const g = map.get(r.emoji) || { emoji: r.emoji, count: 0, mine: false, names: [] };
    g.count += 1;
    if (isMineFn(r)) g.mine = true;
    g.names.push(isMineFn(r) ? "You" : r.by?.name || "Someone");
    map.set(r.emoji, g);
  });
  return [...map.values()];
};

// Bubble keezha chips: 👍 2  ❤️ 1 — click pannaa en reaction on / off
export const ReactionBar = ({ reactions, isMineFn, onToggle, disabled, align = "start" }) => {
  const groups = groupReactions(reactions, isMineFn);
  if (!groups.length) return null;
  return (
    <div className={`mt-1 flex flex-wrap gap-1 ${align === "end" ? "justify-end" : ""}`}>
      {groups.map((g) => (
        <button
          key={g.emoji}
          type="button"
          disabled={disabled || !onToggle}
          onClick={() => onToggle?.(g.emoji)}
          title={g.names.join(", ")}
          aria-label={`${g.emoji} ${g.count} — ${g.names.join(", ")}`}
          aria-pressed={g.mine}
          className={`inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs font-semibold shadow-sm transition disabled:cursor-default ${g.mine ? "border-blue-300 bg-blue-50 text-blue-800" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}
        >
          <span className="text-sm leading-none">{g.emoji}</span>
          {g.count}
        </button>
      ))}
    </div>
  );
};

// Bubble pakkathula 😊 button — quick reactions + full emoji list
export const ReactButton = ({ onPick, disabled, className = "" }) => {
  const btnRef = useRef(null);
  const boxRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const pos = usePopPosition(btnRef, open && !full, 300, 48);
  const close = useCallback(() => setOpen(false), []);
  useOutsideClose(open && !full, [boxRef, btnRef], close);
  if (disabled) return null;
  const pick = (e) => {
    onPick(e);
    setOpen(false);
    setFull(false);
  };
  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => {
          setFull(false);
          setOpen((v) => !v);
        }}
        aria-label="Add reaction"
        title="Add reaction"
        className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:text-amber-600 ${className}`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="13" r="8" />
          <path d="M7.5 15s1.2 1.8 3.5 1.8 3.5-1.8 3.5-1.8M8.5 11h.01M13.5 11h.01" />
          <path d="M19 2v5M16.5 4.5h5" />
        </svg>
      </button>
      {open && !full && pos &&
        createPortal(
          <div
            ref={boxRef}
            role="dialog"
            aria-label="Choose a reaction"
            style={{ position: "fixed", left: pos.left, top: pos.top, zIndex: 100001 }}
            className="flex items-center gap-0.5 rounded-full border border-gray-200 bg-white px-1.5 py-1 shadow-xl"
          >
            {QUICK_REACTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => pick(e)}
                aria-label={`React ${e}`}
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:scale-125 hover:bg-gray-100"
              >
                {e}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFull(true)}
              aria-label="More emojis"
              title="More emojis"
              className="flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold text-gray-500 hover:bg-gray-100"
            >
              +
            </button>
          </div>,
          document.body,
        )}
      <EmojiPicker
        anchorRef={btnRef}
        open={open && full}
        onClose={() => {
          setOpen(false);
          setFull(false);
        }}
        onPick={pick}
      />
    </>
  );
};

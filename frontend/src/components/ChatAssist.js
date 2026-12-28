import React, { useState } from "react";
import axios from "axios";

function localResult(rows, mode) {
  const lines = rows.map((m) => m.content.trim());
  if (mode === "summary") {
    const scores = lines.map((line, i) => ({
      i,
      score:
        Math.min(80, line.length) +
        (/\?|tomorrow|today|please|agreed|deadline|\d/i.test(line) ? 50 : 0) +
        i,
    }));
    return scores
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .sort((a, b) => a.i - b.i)
      .map(({ i }) => "• " + lines[i].slice(0, 180))
      .join("\n");
  }
  const last = lines[lines.length - 1];
  if (/thank|thanks/i.test(last))
    return ["You're welcome!", "Glad that helped.", "Anytime!"];
  if (/^(hi|hello|hey)\b/i.test(last))
    return ["Hey! How are you?", "Hi there!", "Hey, what's up?"];
  if (/meet|call|free|available/i.test(last))
    return [
      "What time works for you?",
      "Let me check my schedule.",
      "Can we do it later?",
    ];
  if (/\?/.test(last))
    return ["Let me check.", "Could you clarify?", "Can I get back to you?"];
  return ["Got it, thanks!", "Tell me more.", "Sounds good."];
}

export default function ChatAssist({ chatId, messages, token, onPick }) {
  const [mode, setMode] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState(false);
  const rows = messages
    .filter(
      (m) =>
        (m.chat?._id || m.chat) === chatId && !m.fileUrl && m.content?.trim()
    )
    .slice(-20);
  function choose(next) {
    setResult(null);
    setMode(next === mode ? "" : next);
  }
  function fallback() {
    setLocal(true);
    setResult(localResult(rows, mode));
  }
  async function generate() {
    setBusy(true);
    try {
      const { data } = await axios.post(
        "/api/message/assist",
        { chatId, mode, consent: true },
        { headers: { Authorization: "Bearer " + token }, timeout: 22000 }
      );
      if (!data?.result) throw new Error();
      setLocal(false);
      setResult(data.result);
    } catch {
      fallback();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="assist">
      <div className="assistBar">
        <button
          disabled={busy}
          aria-pressed={mode === "summary"}
          onClick={() => choose("summary")}
        >
          ✧ Summarise
        </button>
        <button
          disabled={busy}
          aria-pressed={mode === "replies"}
          onClick={() => choose("replies")}
        >
          Smart replies
        </button>
        {mode && (
          <button
            disabled={busy}
            aria-label="Close assistant"
            onClick={() => choose(mode)}
          >
            ×
          </button>
        )}
      </div>
      {mode && (
        <div role="status" className="assistBody">
          {busy ? (
            "Working…"
          ) : result ? (
            <>
              <small>
                {local
                  ? "On device · " +
                    (mode === "summary"
                      ? "Message highlights"
                      : "Suggested templates") +
                    " (no AI)"
                  : "Groq AI · Check before using"}
              </small>
              {mode === "summary" ? (
                <p>{result}</p>
              ) : (
                result.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => {
                      onPick(reply);
                      choose(mode);
                    }}
                  >
                    {reply}
                  </button>
                ))
              )}
            </>
          ) : !rows.length ? (
            "No text messages yet."
          ) : (
            <>
              <p>
                Send up to 20 recent messages to Groq for AI processing? Text
                may contain private details. Only continue with everyone’s
                permission. Files are excluded.
              </p>
              <button onClick={generate}>Allow once</button>
              <button onClick={fallback}>
                Use local {mode === "summary" ? "highlights" : "templates"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

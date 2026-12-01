import { useEffect, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mic, Paperclip, Send } from "lucide-react";

const PLACEHOLDERS = [
  "Ask a question about your documents...",
  "Summarise my uploaded document.",
  "Find important information in my files.",
  "What are the key points of this document?",
  "Compare information across my documents.",
];

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onAttach: () => void;
  processing?: boolean;
};

export function AIChatInput({ value, onChange, onSend, onAttach, processing = false }: Props) {
  const [active, setActive] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const canSend = value.trim().length > 0 && !processing;

  useEffect(() => {
    if (active || value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setPlaceholderIndex((index) => (index + 1) % PLACEHOLDERS.length), 3200);
    return () => window.clearInterval(timer);
  }, [active, value]);

  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <motion.div
      className="chat-input"
      animate={{ height: processing ? 88 : active || value ? 70 : 60, boxShadow: active ? "0 10px 32px rgba(32,48,33,.12)" : "0 3px 14px rgba(32,48,33,.07)" }}
      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 24 }}
    >
      <div className="chat-input-row">
        <button className="icon-button" onClick={onAttach} title="Upload documents" aria-label="Upload documents" type="button">
          <Paperclip size={19} />
        </button>
        <div className="chat-text-wrap">
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => setActive(true)}
            onBlur={() => setActive(false)}
            onKeyDown={keyDown}
            aria-label="Message IntelliAssist"
            rows={1}
            disabled={processing}
          />
          {!active && !value && <div className="animated-placeholder" aria-hidden="true"><AnimatePresence mode="wait"><motion.span key={placeholderIndex} initial={reduceMotion ? false : { opacity: 0, y: 7, filter: "blur(5px)" }} animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }} transition={{ duration: reduceMotion ? 0 : 0.28 }}>{PLACEHOLDERS[placeholderIndex]}</motion.span></AnimatePresence></div>}
        </div>
        <button className="icon-button muted" title="Voice input coming later" aria-label="Voice input coming later" type="button" disabled>
          <Mic size={19} />
        </button>
        <button className="send-button" onClick={onSend} disabled={!canSend} type="button" aria-label="Send message">
          {processing ? <span className="spinner" /> : <Send size={17} />}
        </button>
      </div>
      <AnimatePresence>
        {processing && <motion.div className="input-status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>Frogurt is looking through your documents…</motion.div>}
      </AnimatePresence>
    </motion.div>
  );
}

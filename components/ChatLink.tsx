"use client";

export default function ChatLink({ children = "chat" }: { children?: React.ReactNode }) {
  return (
    <button type="button" className="lvf-inline" onClick={() => window.dispatchEvent(new Event("itflew:open-chat"))}>
      {children}
    </button>
  );
}

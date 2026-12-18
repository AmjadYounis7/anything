import { INK } from "../../landing.config";

const CHAT = [
  { cls: "pv-m1", name: "Mara", text: "Wrapping the delay now." },
  { cls: "pv-m2", name: "Theo", text: "Jitter helper is at the bottom." },
  { cls: "pv-m3", name: "Ines", text: "Left a comment on line 6." },
];

export function PreviewSidebar() {
  return (
    <div className="border-line flex min-w-0 flex-[1_1_280px] flex-col gap-4 border-l p-5 text-[15px]">
      <div
        className="pv-c author-rule rounded-control bg-raised py-3 pr-3.5 pl-4"
        style={{ ["--rule" as string]: INK.ines }}
      >
        <p className="text-muted text-sm">Ines on line 6</p>
        <p className="text-ink-2">Should the wait have an upper limit?</p>
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-muted text-sm font-semibold">Room chat</p>
        {CHAT.map((message) => (
          <p key={message.cls} className={`${message.cls} text-ink-2`}>
            <span className="text-ink font-semibold">{message.name}</span>{" "}
            {message.text}
          </p>
        ))}
      </div>
    </div>
  );
}

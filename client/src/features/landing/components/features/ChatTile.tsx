import { FeatureTile } from "./FeatureTile";

const MESSAGES = [
  { cls: "bt-m1", name: "Theo", text: "Adding a cap now." },
  { cls: "bt-m2", name: "Mara", text: "30 seconds sounds right." },
  { cls: "bt-m3", name: "Ines", text: "Thanks, resolving my comment." },
];

export function ChatTile() {
  return (
    <FeatureTile
      title="Talk in the room"
      text="A chat next to the code, for everyone in the room. Guests can read along."
    >
      <div className="flex flex-col gap-3 p-4 font-sans text-sm">
        {MESSAGES.map((message) => (
          <p key={message.cls} className={`${message.cls} text-ink-2`}>
            <span className="text-ink font-semibold">{message.name}</span>{" "}
            {message.text}
          </p>
        ))}
        <span className="rounded-control border-line-strong text-faint absolute right-4 bottom-4 left-4 border px-3 py-2">
          Message the room
        </span>
      </div>
    </FeatureTile>
  );
}

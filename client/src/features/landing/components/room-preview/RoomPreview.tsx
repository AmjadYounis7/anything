import { PreviewCode } from "./PreviewCode";
import { PreviewHeader } from "./PreviewHeader";
import { PreviewSidebar } from "./PreviewSidebar";

export function RoomPreview() {
  return (
    <div className="flatten-on-scroll">
      <div className="edge sheen rounded-hero overflow-hidden shadow-[0_80px_160px_-60px_rgba(40,129,159,.55),0_0_0_1px_rgba(0,0,0,.4)]">
        <PreviewHeader />
        <div className="flex flex-wrap">
          <PreviewCode />
          <PreviewSidebar />
        </div>
      </div>
    </div>
  );
}

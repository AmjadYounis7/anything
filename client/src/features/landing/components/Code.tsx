import { codeColors } from "../animation/codeColors";

export function Code({ src }: { src: string }) {
  const colors = codeColors(src);

  return (
    <>
      {[...src].map((ch, i) => (
        <span key={i} style={{ color: colors[i] }}>
          {ch}
        </span>
      ))}
    </>
  );
}

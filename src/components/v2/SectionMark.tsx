export default function SectionMark({ number, title }: { number: number; title: string }) {
  return (
    <span className="section-mark eyebrow">
      {String(number).padStart(2, "0")} / {title}
    </span>
  );
}

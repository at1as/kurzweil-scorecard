import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { LABELS, type Verdict } from "@/lib/model";
export function Badge({
  verdict,
  disputed = false,
}: {
  verdict: Verdict;
  disputed?: boolean;
}) {
  return (
    <span className="badge-group">
      <span className={`badge badge-${verdict.toLowerCase()}`}>
        <span className="badge-dot" />
        {LABELS[verdict]}
      </span>
      {disputed && <span className="badge badge-disputed">Disputed</span>}
    </span>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}
export function SectionHeading({
  index,
  title,
  children,
}: {
  index?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {index && <span className="section-number">{index}</span>}
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
    </div>
  );
}
export function External({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ExternalLink size={13} className="inline-icon" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="notice">
      <span className="notice-mark">i</span>
      <div>{children}</div>
    </div>
  );
}

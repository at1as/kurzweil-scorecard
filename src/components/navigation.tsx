"use client";
import { AUTHOR_BLOG } from "@/lib/site-path";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { trackBlogClick } from "./page-views";

export function AuthorBlogLink({
  placement,
}: {
  placement: "header" | "footer";
}) {
  const header = placement === "header";
  const label = header ? "More from Jason" : "Read my blog";
  const Arrow = header ? ArrowUpRight : ArrowRight;
  const track = () => trackBlogClick(placement, label);

  return (
    <a
      href={AUTHOR_BLOG}
      className={header ? "author-cta header-author" : "author-cta"}
      onClick={track}
      onAuxClick={(event) => {
        if (event.button === 1) track();
      }}
    >
      {label} <Arrow size={15} aria-hidden="true" />
    </a>
  );
}

export function Navigation() {
  const path = usePathname();
  const items = [
    ["/", "The Story"],
    ["/predictions/", "Predictions"],
    ["/methodology/", "Methodology"],
    ["/sources/", "Sources"],
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          prefetch={false}
          href="/"
          className="brand"
          aria-label="Kurzweil Scorecard home"
        >
          <span className="brand-symbol" aria-hidden="true">
            k<span>.</span>
          </span>
          <span>
            THE KURZWEIL
            <br />
            <strong>SCORECARD</strong>
          </span>
        </Link>
        <nav aria-label="Main navigation">
          {items.map(([href, label]) => (
            <Link
              prefetch={false}
              key={href}
              href={href}
              aria-current={
                (
                  href === "/"
                    ? path === "/"
                    : path.startsWith(href.slice(0, -1))
                )
                  ? "page"
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <AuthorBlogLink placement="header" />
      </div>
    </header>
  );
}

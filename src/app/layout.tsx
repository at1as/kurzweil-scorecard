import { PageViews } from "@/components/page-views";
import { AUTHOR_HOME, sitePath } from "@/lib/site-path";
import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import "./globals.css";
import { EvidenceProvider } from "@/components/evidence-panel";
import { AuthorBlogLink, Navigation } from "@/components/navigation";
import { REVIEW_LABEL, datasetVersion, predictions } from "@/lib/data";
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const newsreader = localFont({
  src: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
export const metadata: Metadata = {
  title: {
    default: "Ray Kurzweil Prediction Scorecard",
    template: "%s · Kurzweil Scorecard",
  },
  description: `Was Ray Kurzweil wrong? Compare ${predictions.length} predictions by field, see what arrived on time or late, and inspect the evidence behind each judgment.`,
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`}>
      <body>
        <PageViews />
        <EvidenceProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Navigation />
          <main id="main">{children}</main>
          <footer className="site-footer">
            <div>
              <Link href="/" className="footer-brand">
                The Kurzweil Scorecard
                <span>Predictions, judgments, and the evidence</span>
              </Link>
              <p>
                Independent, AI-assisted analysis. Not affiliated with Ray
                Kurzweil.
                <br />
                {REVIEW_LABEL} · Dataset v{datasetVersion}
              </p>
            </div>
            <div className="footer-links">
              <Link href="/methodology/">Methodology</Link>
              <Link href="/sources/">Sources & downloads</Link>
              <a href={sitePath("/data/predictions.json")} download>
                Download JSON ↗
              </a>
              <a
                href="https://github.com/at1as/kurzweil-scorecard"
                aria-label="GitHub repository"
              >
                GitHub ↗
              </a>
            </div>
            <div className="footer-author">
              <div>
                <p>
                  Built by <a href={AUTHOR_HOME}>Jason Willems</a>.
                </p>
                <span>I write about software, AI, and building products.</span>
              </div>
              <AuthorBlogLink placement="footer" />
            </div>
            <div className="footer-bottom">
              Curated collection of {predictions.length} predictions · Source
              catalog and earlier assessments available
            </div>
          </footer>
        </EvidenceProvider>
      </body>
    </html>
  );
}

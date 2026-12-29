import type { Attribution } from "@/lib/attribution";
import { External } from "./ui";

export function ForecastExcerpt({
  attribution,
}: {
  attribution?: Attribution;
}) {
  if (!attribution) return null;
  const { excerpt, source, url, locator, context, corroboration } = attribution;
  return (
    <figure className="evidence-excerpt">
      {excerpt && <blockquote cite={url}>“{excerpt}”</blockquote>}
      <figcaption>
        <External href={url}>{source}</External>
        {" · "}
        {locator}
        {corroboration && (
          <>
            {" · "}
            <External href={corroboration.url}>{corroboration.label}</External>
          </>
        )}
      </figcaption>
      {context && <p>{context}</p>}
    </figure>
  );
}

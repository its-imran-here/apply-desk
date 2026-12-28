import { extractUrl } from "~/lib/links";

export function ExternalLink({ value }: { value: string | null }) {
  if (!value) return <span className="text-muted-foreground">—</span>;
  const url = extractUrl(value);
  if (!url) return <span className="break-all">{value}</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="break-all text-primary underline-offset-4 hover:underline"
    >
      {value}
    </a>
  );
}

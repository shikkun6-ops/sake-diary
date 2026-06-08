import Link from "next/link";

type BreadcrumbNavProps = {
  lang: string;
  showEvents?: boolean;
  showTop?: boolean;
};

export default function BreadcrumbNav({
  lang,
  showEvents = true,
  showTop = true,
}: BreadcrumbNavProps) {
  return (
    <nav style={{ marginBottom: 16, fontSize: 14 }}>
      {showTop && (
        <>
          <Link href={`/${lang}`}>Top</Link>
          {" / "}
        </>
      )}

      {showEvents && (
        <>
          <Link href={`/${lang}/events`}>
            Events
          </Link>
        </>
      )}
    </nav>
  );
}
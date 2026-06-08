"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./FixedNav.module.css";

type FixedNavProps = {
  lang: string;
  dict: {
    home: string;
    search: string;
    posts: string;
    learn: string;
  };
};

export default function FixedNav({ lang, dict }: FixedNavProps) {
  const pathname = usePathname();

  const items = [
    { href: `/${lang}`, label: dict.home },
    { href: `/${lang}/search`, label: dict.search },
    { href: `/${lang}/posts`, label: dict.posts },
    { href: `/${lang}/learn`, label: dict.learn },
  ];

  return (
    <nav className={styles.nav}>
      {items.map((item) => {
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.item} ${active ? styles.active : ""}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
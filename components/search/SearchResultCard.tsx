"use client";

import Link from "next/link";
import styles from "./SearchResultCard.module.css";

export type SearchResult = {
  sake_id: string;
  sake_name: string;
  brewery_id: string | null;
  brewery_name: string | null;
  brewery_address: string | null;
  rating: number | null;
  want_to_drink_again: boolean | null;
  is_my_best: boolean;

  tasting_note?: {
    sake_id: string;
    rating: number | null;
    aroma_note: string | null;
    taste_note: string | null;
    memo: string | null;
    want_to_drink_again: boolean | null;
    is_public: boolean | null;
    tasted_at: string | null;
  } | null;
};

type SearchResultCardProps = {
  item: SearchResult;
  lang: string;
  dict: {
    myBest: string;
    breweryUnset: string;
    wantToDrinkAgain: string;
  };
};

export default function SearchResultCard({
  item,
  lang,
  dict,
}: SearchResultCardProps) {
  const note = item.tasting_note;

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.sakeName}>
          <Link
            href={`/${lang}/sakes/${item.sake_id}`}
            className={styles.link}
          >
            {item.sake_name}
          </Link>
        </h2>

        {item.is_my_best ? (
          <span className={styles.badge}>{dict.myBest}</span>
        ) : null}
      </div>

      <p className={styles.brewery}>
        {item.brewery_name ?? dict.breweryUnset}
      </p>

      {item.brewery_address ? (
        <p className={styles.address}>{item.brewery_address}</p>
      ) : null}

      <div className={styles.meta}>
        {note?.rating !== null && note?.rating !== undefined ? (
          <span className={styles.rating}>★ {note.rating}</span>
        ) : item.rating !== null ? (
          <span className={styles.rating}>★ {item.rating}</span>
        ) : null}

        {note?.want_to_drink_again ?? item.want_to_drink_again ? (
          <span className={styles.repeat}>{dict.wantToDrinkAgain}</span>
        ) : null}
      </div>

      {note ? (
        <div className={styles.noteBox}>
          <div className={styles.noteTitle}>My tasting note</div>

          {note.aroma_note ? <p>香り：{note.aroma_note}</p> : null}

          {note.taste_note ? <p>味わい：{note.taste_note}</p> : null}

          {note.memo ? <p>メモ：{note.memo}</p> : null}
        </div>
      ) : null}
    </article>
  );
}
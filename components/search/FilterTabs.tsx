"use client";

import styles from "./FilterTabs.module.css";

export type SearchFilter = "all" | "myBest";

type FilterTabsProps = {
  value: SearchFilter;
  onChange: (value: SearchFilter) => void;
};

export default function FilterTabs({ value, onChange }: FilterTabsProps) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="検索フィルター">
      <button
        type="button"
        className={`${styles.tab} ${value === "all" ? styles.active : ""}`}
        onClick={() => onChange("all")}
      >
        All
      </button>

      <button
        type="button"
        className={`${styles.tab} ${value === "myBest" ? styles.active : ""}`}
        onClick={() => onChange("myBest")}
      >
        My Best
      </button>
    </div>
  );
}
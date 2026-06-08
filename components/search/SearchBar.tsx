"use client";

import { useState } from "react";
import styles from "./SearchBar.module.css";

type SearchBarProps = {
  onSearch?: (keyword: string) => void;
  dict: {
    placeholder: string;
    clearLabel: string;
    submit: string;
  };
};

export default function SearchBar({
  onSearch,
  dict,
}: SearchBarProps) {
  const [keyword, setKeyword] = useState("");

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    onSearch?.(keyword.trim());
  };

  const handleClear = () => {
    setKeyword("");
    onSearch?.("__CLEAR__");
  };

  return (
    <form
      className={styles.searchBar}
      onSubmit={handleSubmit}
    >
      <div className={styles.inputWrap}>
        <span className={styles.icon}>🔍</span>

        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={dict.placeholder}
          className={styles.input}
        />

        {keyword ? (
          <button
            type="button"
            onClick={handleClear}
            className={styles.clearButton}
            aria-label={dict.clearLabel}
          >
            ×
          </button>
        ) : null}
      </div>

      <button
        type="submit"
        className={styles.searchButton}
      >
        {dict.submit}
      </button>
    </form>
  );
}
import Link from "next/link";
import styles from "./language.module.css";

const languages = [
  { code: "ja", label: "日本語", sub: "Japanese" },
  { code: "en", label: "English", sub: "English" },
  { code: "ko", label: "한국어", sub: "Korean" },
  { code: "zh-TW", label: "繁體中文", sub: "Traditional Chinese" },
];

export default function LanguageSelectPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.kicker}>My sake tasting log</p>
        <h1 className={styles.title}>Sake Diary</h1>
        <p className={styles.lead}>
          Choose your language to start your tasting diary.
        </p>

        <div className={styles.languageGrid}>
          {languages.map((lang) => (
            <Link
              key={lang.code}
              href={`/${lang.code}`}
              className={styles.languageButton}
            >
              <strong>{lang.label}</strong>
              <span>{lang.sub}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
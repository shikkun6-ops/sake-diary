import type { Dict } from "@/lib/types";
import { ja } from "./ja";
import { en } from "./en";
import { ko } from "./ko";
import { zhTW } from "./zh-TW";

const dictionaries: Record<string, Dict> = {
  ja,
  en,
  ko,
  "zh-TW": zhTW,
};

export function getDict(lang: string): Dict {
  return dictionaries[lang] ?? dictionaries.ja;
}
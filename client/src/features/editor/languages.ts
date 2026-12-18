import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import type { Extension } from "@codemirror/state";

const LANGUAGES: Record<string, () => Extension> = {
  typescript: () => javascript({ typescript: true }),
  javascript: () => javascript(),
  python: () => python(),
  java: () => java(),
  "c++": () => cpp(),
  cpp: () => cpp(),
};

export function languageExtension(language: string): Extension {
  const create = LANGUAGES[language.toLowerCase()];
  return create ? create() : [];
}

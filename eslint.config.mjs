import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [...compat.extends("next/core-web-vitals")].map((config) => {
  if (!config?.languageOptions?.parser) {
    return config;
  }

  const { parser, ...languageOptionsWithoutParser } = config.languageOptions;
  return {
    ...config,
    languageOptions: languageOptionsWithoutParser,
  };
});

export default eslintConfig;

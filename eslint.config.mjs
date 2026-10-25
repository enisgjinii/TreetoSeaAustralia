import next from "eslint-config-next";
import prettier from "eslint-config-prettier";

/**
 * Flat ESLint config: Next's recommended rules plus Prettier, which owns
 * formatting. The React Compiler rules shipped with eslint-config-next v16 flag
 * patterns this studio relies on deliberately — three.js objects mutated outside
 * React, "latest value" refs read during render, and mount-time state sync — so
 * they stay enabled as warnings instead of blocking the build.
 */
const config = [
  ...next,
  prettier,
  {
    ignores: ["qa/**", "scripts/**", ".next/**", "node_modules/**", "next-env.d.ts"],
  },
  {
    rules: {
      "@next/next/no-img-element": "off",
      "react-hooks/exhaustive-deps": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
    },
  },
];

export default config;

import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [...next, ...ts, { ignores: [".next/**", ".next-teste/**", "next-env.d.ts", "resultados/**"] }];
export default config;

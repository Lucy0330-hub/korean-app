// `?raw` imports return the file content as a string (Turbopack rule in next.config.ts, built into Vite).
declare module "*?raw" {
  const content: string;
  export default content;
}

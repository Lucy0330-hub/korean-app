export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-50 px-6 text-center font-sans dark:bg-black">
      <p className="text-5xl" lang="ko">
        안녕하세요
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
        Học tiếng Hàn
      </h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Korean for Vietnamese learners — Hangul, vocabulary and an AI tutor.
      </p>
    </main>
  );
}

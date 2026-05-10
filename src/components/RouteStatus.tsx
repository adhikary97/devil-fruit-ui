import Link from "next/link";

type RouteStatusProps = {
  title: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
  variant?: "loading" | "empty" | "error";
};

export function RouteStatus({
  title,
  message,
  actionHref,
  actionLabel,
  variant = "empty",
}: RouteStatusProps) {
  const isLoading = variant === "loading";

  return (
    <section
      aria-live={isLoading ? "polite" : undefined}
      className="tech-panel mx-auto flex min-h-[24rem] w-full max-w-3xl flex-col items-center justify-center px-6 py-10 text-center"
      role={isLoading ? "status" : variant === "error" ? "alert" : "status"}
    >
      {isLoading ? (
        <div
          aria-hidden="true"
          className="mb-5 h-10 w-10 animate-pulse rounded-full border-4 border-neutral-200 border-t-sea"
        />
      ) : null}
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted">{message}</p>
      {actionHref && actionLabel ? (
        <Link
          className="tech-button mt-5 inline-flex h-10 items-center px-4 text-sm font-semibold"
          href={actionHref}
        >
          {actionLabel}
        </Link>
      ) : null}
    </section>
  );
}

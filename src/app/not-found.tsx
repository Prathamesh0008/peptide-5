import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo">
        404 · Not found
      </p>
      <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight text-indigo">
        That record does not exist
      </h1>
      <p className="mt-4 text-base text-indigo-muted">
        The pack, collection or batch document URL could not be found in Nila Assay.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/shop"
          className="bg-indigo px-6 py-2 text-base font-medium text-paper transition-colors hover:bg-indigo-soft"
        >
          Browse catalogue
        </Link>
        <Link
          href="/certificates"
          className="border border-rule bg-lilac px-6 py-2 text-base font-medium text-indigo transition-colors hover:border-indigo"
        >
          Check lab results
        </Link>
      </div>
    </section>
  );
}

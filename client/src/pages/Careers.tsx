import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'wouter';

const creatorImage = 'https://lpvekjkovcfaovnytcec.supabase.co/storage/v1/object/public/assets/team/ceo.jpg';

const focusAreas = [
  {
    number: '01',
    title: 'Thoughtful discovery',
    description: 'A clear, visual way to explore pieces and find a style that feels like your own.',
  },
  {
    number: '02',
    title: 'A smoother shop',
    description: 'Product details, wishlists, delivery addresses, and checkout brought into one simple flow.',
  },
  {
    number: '03',
    title: 'Built to keep improving',
    description: 'An independent project shaped by careful iteration, useful feedback, and a love of fashion.',
  },
];

export default function CareersPage() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-14 text-white sm:px-6 lg:px-8">
      <Helmet>
        <title>Careers &amp; the Creator — Dripster</title>
        <meta name="description" content="Meet Satyam Rai, the solo developer building Dripster." />
      </Helmet>

      <div className="mx-auto max-w-6xl">
        <section className="grid items-center gap-12 rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 p-7 sm:p-10 lg:grid-cols-[1.25fr_0.75fr] lg:p-14">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm font-medium text-red-300">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              Independently built
            </p>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              One developer.<br />
              <span className="text-red-400">A whole lot of drip.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">
              Dripster is an independent fashion commerce project focused on making style discovery feel fresh,
              easy, and personal.
            </p>
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-3 font-semibold text-white transition hover:bg-red-400"
            >
              Get in touch <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="mx-auto w-full max-w-sm">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-800 p-2 shadow-2xl shadow-red-950/20">
              {imageFailed ? (
                <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-zinc-800 text-7xl font-bold text-red-400">
                  SR
                </div>
              ) : (
                <img
                  src={creatorImage}
                  alt="Satyam Rai"
                  className="aspect-[4/5] w-full rounded-2xl object-cover"
                  loading="lazy"
                  decoding="async"
                  onError={() => setImageFailed(true)}
                />
              )}
              <div className="absolute inset-x-2 bottom-2 rounded-b-2xl bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-5 pt-14">
                <p className="text-2xl font-bold">Satyam Rai</p>
                <p className="mt-1 text-sm font-medium text-red-300">Solo Developer</p>
              </div>
            </div>
            <p className="mt-4 text-center text-sm text-zinc-500">The person behind the product, from first sketch to launch.</p>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mb-9 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-400">The approach</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Small team. Hands-on by design.</h2>
            <p className="mt-4 leading-7 text-zinc-400">
              Every part of Dripster is being shaped with the same goal: make shopping feel considered, straightforward,
              and worth coming back to.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {focusAreas.map((area) => (
              <article key={area.number} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 sm:p-7">
                <span className="text-sm font-semibold tracking-widest text-red-400">{area.number}</span>
                <h3 className="mt-5 text-xl font-semibold">{area.title}</h3>
                <p className="mt-3 leading-7 text-zinc-400">{area.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-zinc-900 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-400">Build with us</p>
            <h2 className="mt-2 text-2xl font-bold">Have an idea or want to collaborate?</h2>
            <p className="mt-2 text-zinc-400">I’d love to hear what you have in mind.</p>
          </div>
          <Link href="/contact" className="inline-flex shrink-0 items-center justify-center rounded-xl border border-white/20 px-5 py-3 font-semibold transition hover:border-red-400 hover:text-red-300">
            Contact Satyam <span className="ml-2" aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </main>
  );
}

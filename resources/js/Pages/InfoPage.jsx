import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function InfoPage({ page }) {
  return (
    <AppLayout>
      <Head title={page.title} />

      <div className="min-h-[60vh] bg-white px-4 py-14 text-slate-900 transition-colors dark:bg-[#0E1427] dark:text-slate-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              {page.eyebrow}
            </span>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {page.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{page.summary}</p>
          </div>

          <div className="space-y-6">
            {(page.sections || []).map((section) => (
              <section
                key={section.heading}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-[#131B35]"
              >
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{section.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{section.body}</p>
              </section>
            ))}
          </div>

          <Link
            href="/shopall"
            className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <ArrowLeft className="h-4 w-4" /> Continue shopping
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}

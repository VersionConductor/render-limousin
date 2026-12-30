import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, MailCheck, AlertCircle } from 'lucide-react';

export default function VerifyEmail({ status }) {
    const { auth, flash } = usePage().props;
    const userEmail = auth?.user?.email;
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Email Verification" />

            <div className="mb-5 flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                    <MailCheck className="w-5 h-5" />
                </div>
                <div>
                    <h1 className="text-lg font-black text-slate-900 dark:text-white">
                        Verify Your Email
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        One last step before you start shopping
                    </p>
                </div>
            </div>

            <div className="mb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Thanks for signing up! Before getting started, please verify your
                email address{userEmail ? ' (' : ''}
                {userEmail && (
                    <span className="font-semibold text-slate-900 dark:text-white">
                        {userEmail}
                    </span>
                )}
                {userEmail ? ')' : ''} by clicking on the verification link we
                emailed to you. If you didn&apos;t receive the email, we will
                gladly send you another.
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                        A new verification link has been sent to{' '}
                        <strong className="font-semibold">
                            {userEmail || 'your email address'}
                        </strong>
                        .
                    </span>
                </div>
            )}

            {flash?.error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{flash.error}</span>
                </div>
            )}

            <form onSubmit={submit}>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <PrimaryButton disabled={processing}>
                        {processing ? 'Sending...' : 'Resend Verification Email'}
                    </PrimaryButton>

                    <div className="flex items-center gap-4">
                        <Link
                            href={route('dashboard.profile.edit')}
                            className="rounded-md text-xs font-medium text-indigo-600 dark:text-indigo-400 underline hover:text-indigo-700 dark:hover:text-indigo-300 focus:outline-none"
                        >
                            Change Email
                        </Link>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 underline hover:text-slate-900 dark:hover:text-white focus:outline-none"
                        >
                            Log Out
                        </Link>
                    </div>
                </div>
            </form>
        </GuestLayout>
    );
}

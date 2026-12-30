import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    cities,
    profileData,
    className = '',
}) {
    const { auth, flash } = usePage().props;
    const user = auth.user;
    const [avatarPreview, setAvatarPreview] = useState(profileData.avatar || '');
    const [resendingVerification, setResendingVerification] = useState(false);

    const { data, setData, post, patch, errors, processing, recentlySuccessful } =
        useForm({
            _method: 'PATCH',
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            email: profileData.email || '',
            avatar: null,   // Holds the raw uploaded file object
            city: profileData.city || '',
            date_of_birth: profileData.date_of_birth || '',
            bio: profileData.bio || '',
            phone_number: profileData.phone_number || '',
            website: profileData.website || '',
    });

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('avatar', file);
            setAvatarPreview(URL.createObjectURL(file))
        }
    }


    const submit = (e) => {
        e.preventDefault();

        post(route('dashboard.profile.update'), {
            forceFormData: true
        });
    };

    return (
        <section className={className}>
            {/* Header Section */}
            <header className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Public Profile</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage how your information is displayed publicly across the application.</p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">

                {/* Dynamic Avatar Row */}
                <div className="flex items-center gap-4 py-3">
                    <div className="h-20 w-20 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden ring-4 ring-slate-100 dark:ring-slate-800/80">
                        {avatarPreview ? (
                            <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full w-full flex items-center justify-center text-slate-500 dark:text-slate-300 font-bold bg-slate-100 dark:bg-slate-800">
                                {data.first_name?.charAt(0) || '?'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Profile Picture</label>
                        <div className="mt-2 flex items-center gap-3">
                            <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium py-2 px-3 rounded-lg shadow-sm">
                                Change Photo
                                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                            </label>
                        </div>
                        {errors.avatar && <p className="text-red-500 text-xs mt-1">{errors.avatar}</p>}
                    </div>
                </div>

                {/* Grid Rows for Information Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    
                    {/* Standard Text Input */}
                    <div>
                        <InputLabel htmlFor="first_name" value="First Name" />

                        <TextInput
                            id="first_name"
                            className="mt-1 block w-full"
                            value={data.first_name}
                            onChange={(e) => setData('first_name', e.target.value)}
                            required
                            isFocused
                            autoComplete="first_name"
                        />

                        <InputError className="mt-2" message={errors.first_name} />
                    </div>

                    {/* Standard Text Input */}
                    <div>
                        <InputLabel htmlFor="last_name" value="Last Name" />

                        <TextInput
                            id="last_name"
                            className="mt-1 block w-full"
                            value={data.last_name}
                            onChange={(e) => setData('last_name', e.target.value)}
                            required
                            isFocused
                            autoComplete="last_name"
                        />

                        <InputError className="mt-2" message={errors.last_name} />
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <InputLabel htmlFor="email" value="Email" />
                            {mustVerifyEmail && (
                                user?.email_verified_at ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                                        Verified
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                                        Unverified
                                    </span>
                                )
                            )}
                        </div>

                        <TextInput
                            id="email"
                            type="email"
                            className="mt-1 block w-full"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            autoComplete="username"
                        />

                        <InputError className="mt-2" message={errors.email} />
                    </div>

                    {mustVerifyEmail && !user?.email_verified_at && (
                        <div className="sm:col-span-2 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 space-y-2">
                            <p className="text-sm text-amber-800 dark:text-amber-200">
                                Your email address is unverified.{' '}
                                <button
                                    type="button"
                                    disabled={resendingVerification}
                                    onClick={() =>
                                        router.post(
                                            route('verification.send'),
                                            {},
                                            {
                                                preserveScroll: true,
                                                onStart: () => setResendingVerification(true),
                                                onFinish: () => setResendingVerification(false),
                                            },
                                        )
                                    }
                                    className="font-semibold underline text-amber-900 dark:text-amber-100 hover:text-indigo-600 dark:hover:text-indigo-300 focus:outline-none disabled:opacity-50"
                                >
                                    {resendingVerification
                                        ? 'Sending verification email...'
                                        : 'Click here to re-send the verification email.'}
                                </button>
                            </p>

                            {status === 'verification-link-sent' && (
                                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                    A new verification link has been sent to your email address.
                                </div>
                            )}

                            {flash?.error && (
                                <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                                    {flash.error}
                                </div>
                            )}
                        </div>
                    )}

                    {/* City Selection/Dropdown List Input */}
                    <div>
                        <InputLabel htmlFor="city" value="City" />
                        <select 
                            id="city"
                            value={data.city}
                            onChange={(e) => setData('city', e.target.value)}
                            className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B35] text-slate-900 dark:text-slate-100 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                        >
                            <option disabled value=''>--Choose--</option>
                            {cities.map(city => (
                                <option value={city.value} key={city.value}>{city.label}</option>
                            ))}
                        </select>
                        <InputError className="mt-2" message={errors.city} />
                    </div>

                    {/* Structured/Formatted Field Input (Website) */}
                    <div>
                        <InputLabel htmlFor="website" value="Website" />
                        <TextInput
                            id="website"
                            className="mt-1 block w-full"
                            value={data.website}
                            onChange={(e) => setData('website', e.target.value)}
                            autoComplete="website"
                            placeholder="yourportfolio.com" 
                        />

                        <InputError className="mt-2" message={errors.website} />
                    </div>

                    <div>
                        <InputLabel htmlFor="phone_number" value="Phone Number" />
                        <TextInput
                            id="phone_number"
                            type="text"
                            className="mt-1 block w-full"
                            value={data.phone_number}
                            onChange={(e) => setData('phone_number', e.target.value)}
                            autoComplete="phone_number"
                            placeholder="Your phone number" 
                        />

                        <InputError className="mt-2" message={errors.phone_number} />
                    </div>

                    <div>
                        <InputLabel htmlFor="date_of_birth" value="Date of Birth" />
                        <TextInput
                            id="date_of_birth"
                            type="date" 
                            className="mt-1 block w-full"
                            defaultValue={data.date_of_birth}
                            onChange={(e) => setData('date_of_birth', e.target.value)}
                            max={new Date().toISOString().split("T")[0]} 
                            autoComplete="phone"
                            placeholder="Your phone number" 
                        />
                        <InputError className="mt-2" message={errors.date_of_birth} />
                    </div>

                    {/* Custom Textarea / Bio Element */}
                    <div className="sm:col-span-2">
                        <label htmlFor="bio" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Biography</label>
                        <textarea 
                            id="bio" 
                            rows="4"
                            value={data.bio}
                            onChange={(e) => setData('bio', e.target.value)}
                            placeholder="Briefly describe your background, career path, or interests..." 
                            className="mt-1.5 block w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B35] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
                        ></textarea>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Brief summary for your profile. Maximum 300 characters.</p>
                        <InputError className="mt-2" message={errors.bio} />
                    </div>

                </div>

                <div className="flex items-center gap-4">
                    <PrimaryButton disabled={processing}>Save</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Saved.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import DashboardLayout from '@/Layouts/DashboardLayout';

export default function Edit({ mustVerifyEmail, status, cities, profileData }) {
  return (
    <DashboardLayout
      header={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
              <span>Account</span>
              <span className="text-slate-400 dark:text-slate-600">/</span>
              <span className="text-slate-900 dark:text-gray-200">Profile</span>
            </div>
          </div>
        </div>
      }
    >
      <Head title="Profile" />

      <div className="py-6">
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-6 sm:p-8 transition-colors">
            <UpdateProfileInformationForm
              mustVerifyEmail={mustVerifyEmail}
              status={status}
              cities={cities}
              profileData={profileData}
              className="max-w-xl"
            />
          </div>

          <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-6 sm:p-8 transition-colors">
            <UpdatePasswordForm className="max-w-xl" />
          </div>

          <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-6 sm:p-8 transition-colors">
            <DeleteUserForm className="max-w-xl" />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

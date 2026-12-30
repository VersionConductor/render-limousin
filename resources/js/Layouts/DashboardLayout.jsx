import withDashboard from '@/hoc/withDashboard';
import { useSidebar } from '@/hooks/SidebarContext';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SidebarContent from '@/Pages/partials/SidebarContent';
import { usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import { Toaster } from "sonner";

// ── DashboardLayout ──────────────────────────────────────────────────────────
// Wraps AuthenticatedLayout and injects a persistent sidebar.
// Props:
//   children  – page content
//   activeNav – which sidebar item to highlight (auto-detected from URL if omitted)


function DashboardLayout({ children, activeNav, header }) {
  const page = usePage();
  const user = page.props.auth?.user;
  const currentUrl = page.url ?? '';

  // Auto-detect active nav from the current URL
  const isProfileRoute = currentUrl.startsWith('/profile');
  const tab = new URLSearchParams(currentUrl.split('?')[1] ?? '').get('tab') ?? 'overview';
  const detectedActive = isProfileRoute ? 'profile' : tab;
  const currentActive = activeNav ?? detectedActive;

  const { mobileOpen, setMobileOpen } = useSidebar();

  return (
    <AuthenticatedLayout header={header}>
      <div className="flex gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden sticky top-24 shadow-sm">
          <SidebarContent
            activeNav={currentActive}
            user={user}
            onClose={() => {}}
          />
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
              onClick={() => setMobileOpen(false)}
            />
            {/* Drawer */}
            <div className="relative w-72 bg-white dark:bg-[#131B35] border-r border-slate-200 dark:border-slate-800/80 h-full flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Menu</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent
                  activeNav={currentActive}
                  user={user}
                  onClose={() => setMobileOpen(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      <Toaster 
        richColors 
        position="top-right"
        toastOptions={{
          classNames: {
            actionButton:
              "!bg-red-600 !text-white hover:!bg-red-700 rounded-md px-3 py-1",
            cancelButton:
              "!bg-gray-200 !text-gray-800 hover:!bg-gray-300 rounded-md px-3 py-1",
          },
        }} 
      />
    </AuthenticatedLayout>
  );
}

export default withDashboard(DashboardLayout);
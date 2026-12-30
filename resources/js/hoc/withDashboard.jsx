// withDashboard.jsx
import GlobalLoading from "@/Components/Loading/GlobalLoading";
import { AddressContextProvider } from "@/hooks/AddressContext";
import { SidebarContextProvider } from "@/hooks/SidebarContext";
import { Suspense } from "react";

export default function withDashboard(Layout) {
  return function EnhancedLayout({ children, ...props }) {
    return (
        <SidebarContextProvider>
            <AddressContextProvider>
                <Suspense fallback={<GlobalLoading />}>
                <Layout {...props}>{children}</Layout>
                </Suspense>
            </AddressContextProvider>
        </SidebarContextProvider>
    );
  };
}

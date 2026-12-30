import { createContext, useContext, useState } from "react";

export const SidebarContext = createContext(null);

export function SidebarContextProvider({ children }) {
    const [activeSection, setActiveSection] = useState('overview');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleSidebarOpen = () => {
        setSidebarOpen(prev => !prev);
    }

    return (
        <SidebarContext.Provider value={{ activeSection, setActiveSection, sidebarOpen, setSidebarOpen, handleSidebarOpen, mobileOpen, setMobileOpen }}>
            {children}
        </SidebarContext.Provider>
    );
}

export function useSidebar() {
    const context = useContext(SidebarContext);

    if (context === null) {
        throw new Error(
            "useSidebar must be used within a SidebarContextProvider"
        );
    }

    return context;
}
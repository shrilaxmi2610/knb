import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    CreditCard,
    ArrowLeftRight,
    Send,
    User,
    LogOut,
    Menu,
    X,
    Landmark
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/account', label: 'Account Details', icon: CreditCard },
    { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { path: '/transfer', label: 'Fund Transfer', icon: Send },
    { path: '/profile', label: 'Profile', icon: User },
];

const Sidebar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const linkClasses = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
            ? 'bg-gold text-white shadow-md'
            : 'text-gray-300 hover:bg-dark-blue-lighter hover:text-white'
        }`;

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center gap-3 px-5 py-6 mb-2">
                <div className="w-10 h-10 bg-gold rounded-xl flex items-center justify-center shadow-lg">
                    <Landmark className="w-5 h-5 text-dark-blue" />
                </div>
                <span className="text-xl font-bold text-gold tracking-wide font-[Poppins]">KodBank</span>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 px-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={linkClasses}
                        onClick={() => setMobileOpen(false)}
                    >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Logout */}
            <div className="px-3 pb-6">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 cursor-pointer"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile Toggle */}
            <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-dark-blue text-gold rounded-xl flex items-center justify-center shadow-lg hover:bg-dark-blue-light transition-colors cursor-pointer"
            >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar - Mobile */}
            <aside
                className={`lg:hidden fixed top-0 left-0 h-full w-64 bg-dark-blue z-40 transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <SidebarContent />
            </aside>

            {/* Sidebar - Desktop */}
            <aside className="hidden lg:block fixed top-0 left-0 h-full w-64 bg-dark-blue z-30 shadow-xl">
                <SidebarContent />
            </aside>
        </>
    );
};

export default Sidebar;

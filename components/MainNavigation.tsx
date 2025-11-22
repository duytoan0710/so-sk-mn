
import React from 'react';

type MainView = 'students' | 'signatures' | 'utilities';

interface MainNavigationProps {
    activeView: MainView;
    onNavigate: (view: MainView) => void;
}

const navItems: { id: MainView; label: string; icon: string }[] = [
    { id: 'students', label: 'Danh sách Học sinh', icon: 'fa-users' },
    { id: 'signatures', label: 'Ký số & Xuất sổ', icon: 'fa-file-signature' },
    { id: 'utilities', label: 'Tiện ích', icon: 'fa-cogs' },
];

const MainNavigation: React.FC<MainNavigationProps> = ({ activeView, onNavigate }) => {
    return (
        <nav className="bg-white shadow-sm -mt-2">
            <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
                <div className="relative flex items-center justify-start py-2">
                    <div className="flex items-baseline gap-2 sm:gap-4 flex-wrap">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ease-in-out border ${
                                    activeView === item.id
                                        ? 'bg-teal-600 text-white border-teal-700 shadow-md'
                                        : 'bg-white text-gray-600 border-gray-200 shadow-sm hover:bg-teal-50 hover:border-teal-300 hover:text-teal-700'
                                }`}
                                aria-current={activeView === item.id ? 'page' : undefined}
                            >
                                <i className={`fa-solid ${item.icon}`}></i>
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default MainNavigation;

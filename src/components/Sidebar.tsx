import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Building2, 
  BarChart3, 
  Users, 
  FileText, 
  Wallet, 
  Droplets, 
  Wrench, 
  Home, 
  Receipt,
  Menu,
  ChevronLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';

const Sidebar: React.FC = () => {
  const { profile } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigation = {
    landlord: [
      { name: 'Dashboard', icon: LayoutDashboard, href: '/landlord' },
      { name: 'Properties', icon: Building2, href: '/landlord/properties' },
      { name: 'Users', icon: Users, href: '/landlord/users' },
      { name: 'Reports', icon: BarChart3, href: '/landlord/reports' },
    ],
    manager: [
      { name: 'Units', icon: Home, href: '/manager/units' },
      { name: 'Tenants', icon: Users, href: '/manager/tenants' },
      { name: 'Leases', icon: FileText, href: '/manager/leases' },
      { name: 'Payments', icon: Wallet, href: '/manager/payments' },
      { name: 'Water Bills', icon: Droplets, href: '/manager/water' },
      { name: 'Expenses', icon: Receipt, href: '/manager/expenses' },
      { name: 'Maintenance', icon: Wrench, href: '/manager/maintenance' },
    ],
    caretaker: [
      { name: 'Water Reading', icon: Droplets, href: '/caretaker' },
      { name: 'Maintenance', icon: Wrench, href: '/caretaker/maintenance' },
      { name: 'Units', icon: Home, href: '/caretaker/units' },
    ],
    tenant: [
      { name: 'Home', icon: Home, href: '/tenant' },
      { name: 'My Lease', icon: FileText, href: '/tenant/lease' },
      { name: 'Payments', icon: Wallet, href: '/tenant/payments' },
      { name: 'Water Bills', icon: Droplets, href: '/tenant/water' },
      { name: 'Maintenance', icon: Wrench, href: '/tenant/maintenance' },
    ],
  };

  const roleNav = profile?.role ? navigation[profile.role] : [];

  return (
    <div className={cn(
      "bg-[#1a1a18] text-white h-screen transition-all duration-300 flex flex-col relative z-20",
      isCollapsed ? "w-20" : "w-64"
    )}>
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center text-2xl font-serif">
            <span className="text-white font-bold">Mak</span>
            <span className="text-[#c9a84c] font-bold">ao</span>
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 hover:bg-white/10 rounded-xl ml-auto text-white/60 hover:text-white transition-colors"
        >
          {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex-1 mt-6 px-3 space-y-2 overflow-y-auto custom-scrollbar">
        {roleNav.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === `/${profile?.role}`}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group relative",
              isActive 
                ? "bg-[#c9a84c] text-[#1a1a18] shadow-lg shadow-[#c9a84c]/20" 
                : "hover:bg-white/5 text-white/50 hover:text-white"
            )}
          >
            {({ isActive }) => (
              <>
                <item.icon size={22} className={cn(
                  "shrink-0 transition-transform group-hover:scale-110"
                )} />
                {!isCollapsed && <span className="text-sm font-semibold tracking-wide">{item.name}</span>}
                {!isCollapsed && isActive && (
                  <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-[#1a1a18]" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      {!isCollapsed && (
        <div className="p-8 space-y-4">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Makao Premium</p>
            <p className="text-xs text-white/60 mt-1 leading-relaxed">Managed simply, lived beautifully.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
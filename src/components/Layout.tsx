import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User as UserIcon, Bell } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

const Layout: React.FC = () => {
  const { profile, signOut } = useAuth();

  const roleColors: Record<string, string> = {
    landlord: 'bg-purple-500 text-white',
    manager: 'bg-teal-500 text-white',
    caretaker: 'bg-orange-500 text-white',
    tenant: 'bg-amber-500 text-white',
  };

  return (
    <div className="flex h-screen bg-[#f7f5f0] overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-black/5 bg-white flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center text-2xl font-serif md:hidden">
              <span className="text-[#1a1a18] font-bold">Mak</span>
              <span className="text-[#c9a84c] font-bold">ao</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 border-r border-black/5 pr-4 mr-2">
              <div className="text-right">
                <p className="text-sm font-semibold text-[#1a1a18] leading-tight">{profile?.full_name}</p>
                <Badge variant="outline" className={`text-[10px] h-5 border-none ${roleColors[profile?.role || '']} px-2`}>
                  {profile?.role}
                </Badge>
              </div>
              <div className="h-10 w-10 rounded-full bg-[#f7f5f0] border border-black/5 flex items-center justify-center">
                <UserIcon className="h-5 w-5 text-[#1a1a18]" />
              </div>
            </div>

            <Button variant="ghost" size="icon" className="rounded-full hover:bg-[#f7f5f0]">
              <Bell className="h-5 w-5 text-black/40" />
            </Button>

            <Button variant="ghost" size="icon" onClick={signOut} title="Sign Out" className="rounded-full hover:bg-red-50 hover:text-red-500">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#f7f5f0]/50">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
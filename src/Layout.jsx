import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import { base44 } from "@/api/base44Client";
import { LanguageProvider, useLanguage, t } from "./components/shared/LanguageContext";
import OfflineIndicator from "./components/shared/OfflineIndicator";
import {
  Home, BookOpen, GraduationCap, BarChart3, Bot,
  Menu, X, Globe, LogOut, ChevronRight, User
} from "lucide-react";
import { Button } from "@/components/ui/button";

function NavContent({ currentPageName }) {
  const { lang, toggleLang } = useLanguage();
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const userRole = user?.user_role || "learner";
  
  const navItemsByRole = {
    learner: [
      { name: "Home", icon: Home, label: t(lang, "Home", "Ikhaya") },
      { name: "Subjects", icon: BookOpen, label: t(lang, "Subjects", "Izifundo") },
      { name: "Assessments", icon: GraduationCap, label: t(lang, "Assessments", "Izivivinyo") },
      { name: "Progress", icon: BarChart3, label: t(lang, "Progress", "Inqubekela phambili") },
      { name: "AITutor", icon: Bot, label: t(lang, "AI Tutor", "Uthisha we-AI") },
    ],
    educator: [
      { name: "EducatorDashboard", icon: BarChart3, label: t(lang, "Dashboard", "Ideshibhodi") },
      { name: "Subjects", icon: BookOpen, label: t(lang, "Subjects", "Izifundo") },
      { name: "Assessments", icon: GraduationCap, label: t(lang, "Assessments", "Izivivinyo") },
      { name: "AITutor", icon: Bot, label: t(lang, "AI Tutor", "Uthisha we-AI") },
    ],
    parent: [
      { name: "ParentDashboard", icon: Home, label: t(lang, "Dashboard", "Ideshibhodi") },
      { name: "AITutor", icon: Bot, label: t(lang, "AI Tutor", "Uthisha we-AI") },
    ],
    admin: [
      { name: "AdminDashboard", icon: BarChart3, label: t(lang, "Admin", "I-Admin") },
      { name: "EducatorDashboard", icon: BookOpen, label: t(lang, "Analytics", "Ukuhlaziya") },
      { name: "Subjects", icon: BookOpen, label: t(lang, "Subjects", "Izifundo") },
      { name: "AITutor", icon: Bot, label: t(lang, "AI Tutor", "Uthisha we-AI") },
    ]
  };

  const navItems = navItemsByRole[userRole] || navItemsByRole.learner;

  const NavLink = ({ item }) => {
    const active = currentPageName === item.name;
    return (
      <Link
        to={createPageUrl(item.name)}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
          active
            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }`}
      >
        <item.icon className="w-5 h-5 flex-shrink-0" />
        <span>{item.label}</span>
        {active && <ChevronRight className="w-4 h-4 ml-auto" />}
      </Link>
    );
  };

  return (
    <>
      <style>{`
        :root {
          --nova-primary: #4f46e5;
          --nova-surface: #f8fafc;
        }
        body { background: var(--nova-surface); }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .nova-fade-in { animation: fadeIn 0.4s ease-out; }
      `}</style>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="p-2 hover:bg-gray-100 rounded-xl">
            <Menu className="w-5 h-5 text-gray-700" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="font-bold text-gray-900">NovaLearn</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <OfflineIndicator />
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-xs font-medium text-gray-600"
          >
            <Globe className="w-3.5 h-3.5" />
            {lang === "en" ? "ZU" : "EN"}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl p-6 flex flex-col nova-fade-in">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">N</span>
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 text-lg leading-tight">NovaLearn</h1>
                  <p className="text-xs text-gray-400">by Kwahlelwa Group</p>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map(item => <NavLink key={item.name} item={item} />)}
            </nav>
            {user && (
              <div className="pt-4 border-t border-gray-100 mt-4">
                <div className="flex items-center gap-3 px-3 py-2">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                    <User className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{user.full_name}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-100 flex-col p-6 z-40">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-900 text-lg leading-tight">NovaLearn</h1>
            <p className="text-xs text-gray-400">by Kwahlelwa Group</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map(item => <NavLink key={item.name} item={item} />)}
        </nav>

        <div className="space-y-3 pt-4 border-t border-gray-100">
          <button
            onClick={toggleLang}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
          >
            <Globe className="w-5 h-5" />
            {lang === "en" ? "Switch to isiZulu" : "Switch to English"}
          </button>
          {user && (
            <>
              <div className="flex items-center gap-3 px-4 py-2">
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                  <User className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.full_name}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => base44.auth.logout()}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                {t(lang, "Sign Out", "Phuma")}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <LanguageProvider>
      <NavContent currentPageName={currentPageName} />
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="nova-fade-in">
          {children}
        </div>
      </main>
    </LanguageProvider>
  );
}
import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { BookOpen, GraduationCap, BarChart3, Bot, Wifi, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function QuickAccessGrid({ lang, t }) {
  const items = [
    { icon: BookOpen, label: t(lang, "My Subjects", "Izifundo Zami"), page: "Subjects", color: "bg-indigo-50 text-indigo-600" },
    { icon: GraduationCap, label: t(lang, "Take Assessment", "Yenza Isivivinyo"), page: "Assessments", color: "bg-amber-50 text-amber-600" },
    { icon: BarChart3, label: t(lang, "My Progress", "Inqubekela Yami"), page: "Progress", color: "bg-emerald-50 text-emerald-600" },
    { icon: Bot, label: t(lang, "AI Tutor", "Uthisha we-AI"), page: "AITutor", color: "bg-violet-50 text-violet-600" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item, i) => (
        <motion.div
          key={item.page}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.05 }}
        >
          <Link
            to={createPageUrl(item.page)}
            className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
          >
            <div className={`p-3 rounded-xl ${item.color} mb-3 group-hover:scale-110 transition-transform duration-300`}>
              <item.icon className="w-6 h-6" />
            </div>
            <span className="text-sm font-semibold text-gray-700 text-center">{item.label}</span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
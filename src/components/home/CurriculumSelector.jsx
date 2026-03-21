import React from "react";
import { motion } from "framer-motion";

const curricula = [
  {
    id: "NSC",
    name: "NSC (CAPS)",
    desc: "National Senior Certificate",
    color: "from-emerald-500 to-green-600",
    bgLight: "bg-emerald-50",
    textColor: "text-emerald-700",
    flag: "🇿🇦"
  },
  {
    id: "IEB",
    name: "IEB",
    desc: "Independent Examinations Board",
    color: "from-violet-500 to-purple-600",
    bgLight: "bg-violet-50",
    textColor: "text-violet-700",
    flag: "🇿🇦"
  },
  {
    id: "Cambridge",
    name: "Cambridge",
    desc: "IGCSE & AS/A Level",
    color: "from-sky-500 to-blue-600",
    bgLight: "bg-sky-50",
    textColor: "text-sky-700",
    flag: "🌍"
  }
];

export default function CurriculumSelector({ selected, onSelect, lang, t }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">
        {t(lang, "Choose Your Curriculum", "Khetha Ikharikhulamu Yakho")}
      </h2>
      <p className="text-sm text-gray-500 mb-5">
        {t(lang, "Select your learning track to get personalized content", "Khetha umkhondo wakho wokufunda")}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {curricula.map((c, i) => (
          <motion.button
            key={c.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => onSelect(c.id)}
            className={`relative p-5 rounded-2xl border-2 transition-all duration-300 text-left ${
              selected === c.id
                ? `border-transparent ring-2 ring-offset-2 ${c.textColor} ring-current ${c.bgLight}`
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <div className="text-2xl mb-3">{c.flag}</div>
            <h3 className="font-bold text-gray-900 text-base">{c.name}</h3>
            <p className="text-xs text-gray-500 mt-1">{c.desc}</p>
            {selected === c.id && (
              <div className={`absolute top-3 right-3 w-6 h-6 rounded-full bg-gradient-to-r ${c.color} flex items-center justify-center`}>
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
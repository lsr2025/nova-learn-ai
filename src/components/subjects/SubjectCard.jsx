import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Card } from "@/components/ui/card";
import CurriculumBadge from "../shared/CurriculumBadge";
import ProgressRing from "../shared/ProgressRing";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const iconMap = {
  math: "📐", science: "🔬", physics: "⚛️", chemistry: "🧪",
  biology: "🧬", english: "📝", history: "🏛️", geography: "🌍",
  accounting: "📊", economics: "💹", business: "💼", life_sciences: "🌱",
  default: "📚"
};

export default function SubjectCard({ subject, progress = 0, index = 0 }) {
  const icon = iconMap[(subject.icon || "").toLowerCase()] || iconMap.default;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={createPageUrl(`Subjects?id=${subject.id}`)}>
        <Card className="p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="text-3xl">{icon}</div>
            <ProgressRing percentage={progress} size={44} strokeWidth={4} />
          </div>
          <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-indigo-600 transition-colors">
            {subject.name}
          </h3>
          <p className="text-xs text-gray-500 mb-3">{subject.grade_level}</p>
          <div className="flex items-center justify-between">
            <CurriculumBadge curriculum={subject.curriculum} />
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
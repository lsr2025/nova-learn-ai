import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function HeroSection({ lang, t }) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 rounded-3xl p-8 md:p-12 text-white">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3" />
      <div className="absolute top-20 left-1/2 w-40 h-40 bg-white/5 rounded-full" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-2xl"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4" />
          {t(lang, "AI-Powered Learning", "Ukufunda okuqhutshwa yi-AI")}
        </div>
        
        <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
          {t(lang, "Learn Beyond", "Funda Ngale")}
          <br />
          <span className="text-white/80">{t(lang, "Boundaries", "Kwemingcele")}</span>
        </h1>
        
        <p className="text-base md:text-lg text-white/75 mb-8 max-w-lg leading-relaxed">
          {t(lang,
            "Master NSC, IEB & Cambridge curricula with personalized AI tutoring, adaptive assessments, and offline learning.",
            "Funda izifundo ze-NSC, IEB ne-Cambridge nge-AI eyenziwe ngokukhethekile, izivivinyo eziguqukayo, nokufunda offline."
          )}
        </p>

        <div className="flex flex-wrap gap-3">
          <Link to={createPageUrl("Subjects")}>
            <Button size="lg" className="bg-white text-indigo-700 hover:bg-white/90 font-semibold shadow-xl shadow-indigo-900/20 rounded-xl px-6">
              {t(lang, "Start Learning", "Qala Ukufunda")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link to={createPageUrl("AITutor")}>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl px-6">
              {t(lang, "Meet AI Tutor", "Hlangana no-AI Tutor")}
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
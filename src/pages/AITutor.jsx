import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useLanguage, t } from "../components/shared/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, Loader2, Sparkles, Trash2, BookOpen, Target, GraduationCap, Lightbulb, Globe, Shield } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

export default function AITutor() {
  const { lang } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("explain");
  const [subject, setSubject] = useState("");
  const [user, setUser] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: context } = useQuery({
    queryKey: ["ai-context", subject],
    queryFn: async () => {
      const response = await base44.functions.invoke("getAITutorContext", { subjectId: subject });
      return response.data.context;
    },
    enabled: !!user,
  });

  const { data: subscription } = useQuery({
    queryKey: ["subscription", user?.email],
    queryFn: async () => {
      const response = await base44.functions.invoke("checkSubscription", {});
      return response.data;
    },
    enabled: !!user?.email,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const conversationHistory = messages.map(m => 
        `${m.role === "user" ? "Student" : "Tutor"}: ${m.content}`
      ).join("\n\n");

      const modeInstructions = {
        explain: "Provide a clear, detailed explanation with examples.",
        practice: "Generate practice questions and guide the student through solving them.",
        exam: "Simulate exam conditions with timed questions and detailed feedback.",
        remediation: "Focus on addressing weak areas identified in recent assessments.",
        translate: "Provide explanations in both English and isiZulu."
      };

      const safetyFilter = `
SAFETY RULES (CRITICAL):
- Only provide educational content appropriate for ${context?.gradeLevel || 'Grade 10'}
- Do not answer questions about violence, illegal activities, or inappropriate topics
- If asked inappropriate questions, redirect: "I'm here to help with your studies. Let's focus on [subject]."
- Do not fabricate curriculum requirements
- Stick to established ${context?.framework || 'NSC'} standards`;

      const prompt = `${context?.systemPrompt || 'You are NovaLearn AI Tutor, an expert educator.'}

Mode: ${mode.toUpperCase()} - ${modeInstructions[mode]}

${safetyFilter}

Previous conversation:
${conversationHistory}

Student question: ${input}

Respond according to the mode guidelines and safety rules.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: mode === "exam" || mode === "practice"
      });

      setMessages(prev => [...prev, { role: "assistant", content: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: t(lang, "Sorry, I encountered an error. Please try again.", "Uxolo, ngibhekene nephutha. Sicela uzame futhi.")
      }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = lang === "zu"
    ? ["Chaza i-photosynthesis", "Ngisiza nge-algebra", "Iyini i-Pythagoras theorem?", "Ngifundise nge-cell division"]
    : ["Explain photosynthesis", "Help me with algebra", "What is Pythagoras theorem?", "Teach me about cell division"];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col" style={{ height: "calc(100vh - 4rem)" }}>
      {/* Header */}
      <div className="flex flex-col gap-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              {t(lang, "AI Tutor", "Uthisha we-AI")}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{t(lang, "Curriculum-aware AI tutoring", "Uthisha we-AI oqondene nekharikhulamu")}</p>
          </div>
          {messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setMessages([])}>
              <Trash2 className="w-4 h-4 mr-2" />
              {t(lang, "Clear", "Sula")}
            </Button>
          )}
        </div>

        {/* Subscription Banner */}
        {subscription?.is_trial && (
          <Card className="p-3 border-amber-200 bg-amber-50">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-600" />
              <p className="text-xs text-amber-700">
                {t(lang, `Trial: ${subscription.features?.ai_hours || 10} AI hours remaining`, `Isivivinyo: kusele amahora angu-${subscription.features?.ai_hours || 10}`)}
              </p>
            </div>
          </Card>
        )}

        {/* Context & Mode Selection */}
        <Card className="p-3">
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="explain">
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    {t(lang, "Explain", "Chaza")}
                  </span>
                </SelectItem>
                <SelectItem value="practice">
                  <span className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    {t(lang, "Practice", "Zijwayeze")}
                  </span>
                </SelectItem>
                <SelectItem value="exam">
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    {t(lang, "Exam Prep", "Ivivinyo")}
                  </span>
                </SelectItem>
                <SelectItem value="remediation">
                  <span className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    {t(lang, "Remediation", "Ukulungisa")}
                  </span>
                </SelectItem>
                <SelectItem value="translate">
                  <span className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    {t(lang, "Bilingual", "Izilimi Ezimbili")}
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            {context && (
              <div className="flex gap-2">
                <Badge className="bg-indigo-100 text-indigo-700">{context.framework}</Badge>
                <Badge variant="outline">{context.gradeLevel}</Badge>
                {context.subject && <Badge variant="outline">{context.subject}</Badge>}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Chat area */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{t(lang, "Hi! I'm your AI Tutor", "Sawubona! Ngiyuthisha wakho we-AI")}</h3>
              <p className="text-sm text-gray-500 max-w-sm mb-6">{t(lang, "Ask me anything about your curriculum", "Buza noma yini ngekharikhulamu yakho")}</p>
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                {suggestions.map(s => (
                  <button key={s} onClick={() => { setInput(s); }} className="px-3 py-2 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-indigo-600" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200"
                }`}>
                  {msg.role === "user" ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <div className="prose prose-sm prose-gray max-w-none text-sm [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-4 h-4 text-gray-500" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <form
            onSubmit={e => { e.preventDefault(); sendMessage(); }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={t(lang, "Ask a question...", "Buza umbuzo...")}
              className="flex-1 rounded-xl bg-white"
              disabled={loading}
            />
            <Button type="submit" disabled={!input.trim() || loading} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-4">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
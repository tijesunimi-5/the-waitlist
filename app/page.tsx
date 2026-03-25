"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ArrowRight, Check, HeartPulse, Sparkles, BrainCircuit, ExternalLink, Loader2, Cpu, Stethoscope, Palette, ChevronDown } from "lucide-react";
import VisitorTracker from "@/components/ClientTracker";

// --- DATA ---
const PROJECTS = [
  {
    id: "efaa",
    title: "EFAA",
    desc: "Emergency First-Aid Assistant. Real-time, AI-driven critical response when seconds matter.",
    tag: "In Progress",
    icon: HeartPulse,
    glow: "group-hover:shadow-[0_0_30px_rgba(239,68,68,0.25)]",
    borderHover: "group-hover:border-red-500/50",
    gradient: "from-red-500/10 to-transparent",
  },
  {
    id: "jesus-connect",
    title: "Jesus Connect",
    desc: "A safe haven for emotional and spiritual support. Connecting faith with mental well-being.",
    tag: "Early Stage",
    icon: Sparkles,
    glow: "group-hover:shadow-[0_0_30px_rgba(59,130,246,0.25)]",
    borderHover: "group-hover:border-blue-500/50",
    gradient: "from-blue-500/10 to-transparent",
  },
  // {
  //   id: "cliva",
  //   title: "Cliva",
  //   desc: "Your intelligent AI sales assistant. Automating outreach and 10x-ing business growth.",
  //   tag: "Concept",
  //   icon: BrainCircuit,
  //   glow: "group-hover:shadow-[0_0_30px_rgba(168,85,247,0.25)]",
  //   borderHover: "group-hover:border-purple-500/50",
  //   gradient: "from-purple-500/10 to-transparent",
  // },
];

const COLLAB_ROLES = [
  {
    title: "Tech & Engineering",
    icon: Cpu,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    skills: ["Embedded Systems (ESP32, IoT)", "AI / Machine Learning", "Web Dev (Front/Backend)"]
  },
  {
    title: "Health & Research",
    icon: Stethoscope,
    color: "text-teal-400",
    bg: "bg-teal-500/10",
    border: "border-teal-500/20",
    skills: ["Medical Students", "Nurses / Healthcare Pros", "Health Researchers"]
  },
  {
    title: "Creative & Growth",
    icon: Palette,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    skills: ["UI/UX Designers", "Content Creators", "Community & Marketing"]
  }
];

// --- ANIMATION VARIANTS ---
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

export default function WaitlistHub() {
  // --- STATE ---
  const [email, setEmail] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<string[]>(["efaa"]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: "", visible: false });

  // Collab Form State
  const [showCollabForm, setShowCollabForm] = useState(false);
  const [collabForm, setCollabForm] = useState({
    name: "",
    email: "",
    role: "",
    area: "Tech & Engineering",
    project: "efaa",
    message: ""
  });
  const [isCollabSubmitting, setIsCollabSubmitting] = useState(false);

  // Tracker State
  const sessionStartTime = useRef<number>(0);

  // --- HYDRATION & TRACKER ---
  useEffect(() => {
    sessionStartTime.current = Date.now();

    const loadSavedData = () => {
      const savedEmail = localStorage.getItem("dev_t_email");
      if (savedEmail) {
        setEmail(savedEmail);
        setCollabForm((prev) => ({ ...prev, email: savedEmail }));
      }
    };
    loadSavedData();

    let visitorId = localStorage.getItem("dev_t_visitor_id");
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      localStorage.setItem("dev_t_visitor_id", visitorId);
      localStorage.setItem("dev_t_first_visit", new Date().toISOString());
    }

    const handleUnload = () => {
      const timeSpentMs = Date.now() - sessionStartTime.current;
      const timeSpentSeconds = Math.round(timeSpentMs / 1000);
      console.log(`⏱️ [Tracker] Visitor ${visitorId} left. Time spent: ${timeSpentSeconds}s`);
    };

    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  // --- HANDLERS ---
  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 4000);
  };

  const toggleProject = (id: string, title: string) => {
    let newProjects: string[];

    if (selectedProjects.includes(id)) {
      newProjects = selectedProjects.filter((p) => p !== id);
      if (newProjects.length === 0) {
        showToast("You are no longer on any waitlist.");
      } else {
        showToast(`Removed ${title} from your list.`);
      }
    } else {
      newProjects = [...selectedProjects, id];
      showToast(`Added ${title} to your waitlist! 🚀`);
    }

    setSelectedProjects(newProjects);

    const savedEmail = localStorage.getItem("dev_t_email");
    const visitorId = localStorage.getItem("dev_t_visitor_id");

    if (savedEmail && visitorId) {
      fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: savedEmail, interests: newProjects, visitorId }),
      }).catch(console.error);
    }
  };

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);

    const visitorId = localStorage.getItem("dev_t_visitor_id");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, interests: selectedProjects, visitorId }),
      });

      if (!response.ok) throw new Error("Failed to join");

      localStorage.setItem("dev_t_email", email);
      showToast("You're on the list! 🚀");
    } catch (error) {
      console.error(error);
      showToast("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCollabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCollabSubmitting(true);

    const visitorId = localStorage.getItem("dev_t_visitor_id");

    try {
      const response = await fetch("/api/collaborate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...collabForm, visitorId }),
      });

      if (!response.ok) throw new Error("Failed to submit");

      if (!localStorage.getItem("dev_t_email")) {
        localStorage.setItem("dev_t_email", collabForm.email);
      }

      setCollabForm({ name: "", email: collabForm.email, role: "", area: "Tech & Engineering", project: "efaa", message: "" });
      setShowCollabForm(false);
      showToast("Application received! I'll be in touch. 🤝");
    } catch (error) {
      console.error(error);
      showToast("Something went wrong. Please try again.");
    } finally {
      setIsCollabSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-purple-500/30 overflow-hidden relative">
      <VisitorTracker />
      {/* Background Glow Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-125 h-125 bg-purple-600/30 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-150 h-150 bg-blue-600/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[800px] h-[400px] bg-teal-600/10 blur-[180px] rounded-full pointer-events-none" />

      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-semibold text-lg tracking-tight text-white flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            Dev Tijesunimi
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
            <a href="#projects" className="hover:text-white transition-colors">Projects</a>
            <a href="#collaborate" className="hover:text-white transition-colors">Collaborate</a>
            <a
              href="#"
              target="_blank"
              className="flex items-center gap-1 text-white bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full transition-all border border-white/10"
            >
              Portfolio <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </nav>

      {/* --- TOAST NOTIFICATION --- */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#111] backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3"
          >
            <div className="bg-green-500/20 p-1 rounded-full text-green-400">
              <Check size={16} />
            </div>
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="pt-32 pb-24 px-6 max-w-6xl mx-auto space-y-32">

        {/* --- HERO SECTION --- */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="text-center max-w-4xl mx-auto pt-10 relative z-10"
        >
          <motion.div variants={fadeUp} className="inline-block mb-6 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-gray-300 text-sm font-medium tracking-wide backdrop-blur-md">
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent font-bold">Innovation Hub 2026</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-gray-200 to-gray-600 mb-6 leading-[1.1]">
            Building technology that helps people live better, safer, and longer.
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg md:text-xl text-gray-400 mb-10 leading-relaxed max-w-2xl mx-auto">
            I&apos;m building an ecosystem of products designed for human impact. From AI-driven emergency response to spiritual well-being and business automation.
          </motion.p>

          <motion.form variants={fadeUp} onSubmit={handleJoinWaitlist} className="flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setCollabForm(prev => ({ ...prev, email: e.target.value }));
              }}
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all placeholder:text-gray-600 text-white"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto whitespace-nowrap bg-gradient-to-r from-white to-gray-300 text-black font-semibold px-8 py-4 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Join the Journey"}
            </button>
          </motion.form>
        </motion.section>

        {/* --- PROJECTS SECTION --- */}
        <motion.section
          id="projects"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
        >
          {/* VALUE PROPOSITION GRID */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            {[
              { title: "Priority Beta Access", desc: "Be the first to test and use tools before the public release.", icon: "🚀", color: "text-purple-400" },
              { title: "Behind the Scenes", desc: "Exclusive developer logs, architectural breakdowns, and learnings.", icon: "🧠", color: "text-blue-400" },
              { title: "Shape the Future", desc: "Your feedback directly influences the product roadmap and features.", icon: "🛠️", color: "text-teal-400" }
            ].map((perk, i) => (
              <div key={i} className="flex flex-col items-center text-center p-8 rounded-2xl bg-gradient-to-b from-white/5 to-transparent border border-white/5 hover:border-white/10 transition-colors">
                <div className={`text-4xl mb-5 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] ${perk.color}`}>{perk.icon}</div>
                <h4 className="text-lg font-semibold text-white mb-2">{perk.title}</h4>
                <p className="text-sm text-gray-400 leading-relaxed">{perk.desc}</p>
              </div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} className="mb-10 text-center md:text-left">
            <h2 className="text-3xl font-bold mb-4 text-white">Current Projects</h2>
            <p className="text-gray-400">Select the ones you&apos;re interested in following or beta-testing.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROJECTS.map((project) => {
              const Icon = project.icon;
              const isSelected = selectedProjects.includes(project.id);

              return (
                <motion.div
                  key={project.id}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  onClick={() => toggleProject(project.id, project.title)}
                  className={`group relative cursor-pointer rounded-2xl p-6 bg-[#0a0a0a] border transition-all duration-300 ${isSelected ? "border-white/30 bg-white/5 shadow-[0_0_20px_rgba(255,255,255,0.05)]" : "border-white/5 hover:bg-white/5"
                    } ${project.borderHover} ${project.glow}`}
                >
                  <div className={`absolute top-0 left-0 w-full h-full bg-gradient-to-b ${project.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none`} />

                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className={`p-3 rounded-xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon size={24} className="text-gray-300 group-hover:text-white transition-colors" />
                      </div>
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-400 backdrop-blur-md">
                        {project.tag}
                      </span>
                    </div>

                    <h3 className="text-xl font-semibold mb-2 text-gray-100">{project.title}</h3>
                    <p className="text-sm text-gray-400 mb-8 leading-relaxed line-clamp-3">
                      {project.desc}
                    </p>

                    <div className="flex items-center gap-3 mt-auto pt-4 border-t border-white/5">
                      <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${isSelected ? "bg-purple-500 border-purple-500" : "border-gray-600 group-hover:border-gray-400"
                        }`}>
                        {isSelected && <Check size={14} className="text-white" />}
                      </div>
                      <span className={`text-sm font-medium transition-colors ${isSelected ? "text-purple-400" : "text-gray-500 group-hover:text-gray-300"}`}>
                        {isSelected ? "Interest registered" : "I'm interested"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* --- NEW COLLABORATE / VOLUNTEER SECTION --- */}
        <motion.section
          id="collaborate"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="max-w-5xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-white">Want to build with me?</h2>
            <p className="text-gray-400 leading-relaxed text-lg max-w-2xl mx-auto">
              I&apos;m building real-world solutions across health, AI, and human-centered systems. If you have the skills or passion, you can be part of it.
            </p>
          </motion.div>

          {/* Role Categories Grid */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {COLLAB_ROLES.map((role, i) => {
              const Icon = role.icon;
              return (
                <div key={i} className={`p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group cursor-default`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 border ${role.bg} ${role.border}`}>
                    <Icon size={24} className={`${role.color} group-hover:scale-110 transition-transform`} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-4">{role.title}</h3>
                  <ul className="space-y-3">
                    {role.skills.map((skill, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </motion.div>

          {/* What you'll gain (Refactored to row) */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 border-t border-white/5 pt-16">
            <div>
              <h4 className="text-white font-medium mb-2 text-lg">Portfolio Power</h4>
              <p className="text-sm text-gray-400 leading-relaxed">Work on high-impact, real-world applications that solve actual human problems. Perfect for resumes.</p>
            </div>
            <div>
              <h4 className="text-white font-medium mb-2 text-lg">Skill Acceleration</h4>
              <p className="text-sm text-gray-400 leading-relaxed">Get hands-on with cutting-edge tech (AI integration, Next.js App Router, advanced state management).</p>
            </div>
            <div>
              <h4 className="text-white font-medium mb-2 text-lg">Future Opportunities</h4>
              <p className="text-sm text-gray-400 leading-relaxed">As these projects scale, early contributors will be first in line for equity, revenue share, or founding roles.</p>
            </div>
          </motion.div>

          {/* Requirements Note */}
          <motion.div variants={fadeUp} className="bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-teal-500/10 border border-white/10 rounded-2xl p-8 text-center max-w-3xl mx-auto mb-12">
            <p className="text-xl font-medium text-white mb-2">You don&apos;t need to be perfect.</p>
            <p className="text-gray-400">You just need to be willing to learn, contribute, and build something meaningful.</p>
          </motion.div>

          {/* Form Trigger & Expandable Form */}
          <motion.div variants={fadeUp} className="text-center">
            {!showCollabForm && (
              <button
                onClick={() => setShowCollabForm(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium px-8 py-4 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(147,51,234,0.3)] flex items-center gap-2 mx-auto"
              >
                👉 Apply to Collaborate
              </button>
            )}

            <AnimatePresence>
              {showCollabForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -20 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -20 }}
                  className="overflow-hidden"
                >
                  <form onSubmit={handleCollabSubmit} className="bg-[#050505] border border-white/10 rounded-2xl p-6 md:p-8 space-y-5 shadow-2xl max-w-2xl mx-auto text-left mt-8">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-xl font-semibold text-white">Application Form</h3>
                      <button type="button" onClick={() => setShowCollabForm(false)} className="text-gray-500 hover:text-white text-sm">Cancel</button>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Name</label>
                        <input
                          required
                          type="text"
                          value={collabForm.name}
                          onChange={e => setCollabForm({ ...collabForm, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Email</label>
                        <input
                          required
                          type="email"
                          value={collabForm.email}
                          onChange={e => setCollabForm({ ...collabForm, email: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Area of Interest</label>
                        <div className="relative">
                          <select
                            value={collabForm.area}
                            onChange={e => setCollabForm({ ...collabForm, area: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors text-white appearance-none"
                          >
                            <option className="bg-black">Tech & Engineering</option>
                            <option className="bg-black">Health & Research</option>
                            <option className="bg-black">Creative & Growth</option>
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Specific Role/Skill</label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. UX Designer"
                          value={collabForm.role}
                          onChange={e => setCollabForm({ ...collabForm, role: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-400">Target Project</label>
                      <div className="relative">
                        <select
                          value={collabForm.project}
                          onChange={e => setCollabForm({ ...collabForm, project: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors text-white appearance-none"
                        >
                          <option value="efaa" className="bg-black">EFAA (Emergency First-Aid)</option>
                          <option value="jesus-connect" className="bg-black">Jesus Connect</option>
                          {/* <option value="cliva" className="bg-black">Cliva (AI Sales)</option> */}
                          <option value="any" className="bg-black">Wherever I&apos;m needed</option>
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-400">Why do you want to join?</label>
                      <textarea
                        required
                        rows={3}
                        value={collabForm.message}
                        onChange={e => setCollabForm({ ...collabForm, message: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500/50 transition-colors resize-none text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isCollabSubmitting}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium py-3.5 rounded-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(147,51,234,0.3)] mt-4"
                    >
                      {isCollabSubmitting ? <Loader2 className="animate-spin" size={18} /> : "Submit Application"}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.section>

        {/* --- FINAL CTA --- */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="text-center py-24 border-t border-white/5 relative"
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-[200px] bg-purple-600/10 blur-[100px] rounded-t-full pointer-events-none" />

          <h2 className="text-4xl font-bold mb-6 text-white relative z-10">Be part of the story.</h2>
          <p className="text-gray-400 mb-10 max-w-lg mx-auto relative z-10">
            Don&apos;t miss out on updates, beta access, and launch announcements.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto relative z-10">
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full sm:w-2/3 bg-white/5 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:border-purple-500/50 transition-colors text-white"
            />
            <button
              onClick={handleJoinWaitlist}
              disabled={isSubmitting || !email}
              className="w-full sm:w-1/3 bg-gradient-to-r from-white to-gray-300 text-black font-semibold px-6 py-4 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <>Join <ArrowRight size={16} /></>}
            </button>
          </div>
        </motion.section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 py-8 text-center text-gray-500 text-sm bg-[#050505]">
        <p>© {new Date().getFullYear()} Dev Tijesunimi. Building for humanity.</p>
      </footer>
    </div>
  );
}
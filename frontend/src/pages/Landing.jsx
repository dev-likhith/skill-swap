import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import {
  ArrowRight, Users, Calendar, MessageCircle,
  Star, BookOpen, Shield, Heart, Zap, Check, Folder, Sparkles
} from 'lucide-react';

const features = [
  { icon: Users, title: 'Smart Skill Matching', desc: 'Simply list your skills and we will find the perfect partner. No complex searching needed.', color: 'from-emerald-500 to-teal-500' },
  { icon: Zap, title: 'Lightning Fast Connection', desc: 'Connect and schedule sessions with your skill partners in under 3 minutes, every time.', color: 'from-amber-500 to-orange-500' },
  { icon: Folder, title: 'Organized Learning', desc: 'Share resources, notes, and progress in dedicated session workspaces. Your choice.', color: 'from-violet-500 to-purple-500' },
];

const steps = [
  { num: '1', title: 'Create Your Profile', desc: 'Type or paste your desired skills using simple, intuitive tags.', icon: BookOpen },
  { num: '2', title: 'Preview & Match', desc: 'Review your personalized matches to ensure everything looks perfect before connecting.', icon: Users },
  { num: '3', title: 'Start Swapping', desc: 'Schedule a session and instantly start your collaborative learning journey.', icon: Calendar },
];

// Stagger animation container
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
};

const floatVariants = {
  animate: {
    y: [-6, 6, -6],
    transition: {
      duration: 5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const Landing = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-hidden">
      {/* ── HERO ─────────────────────── */}
      <section ref={heroRef} className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative">
        {/* Floating background orbs */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-10 left-10 w-72 h-72 rounded-full bg-gradient-to-br from-primary-200/40 to-secondary-200/30 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-gradient-to-br from-secondary-200/30 to-primary-200/20 blur-3xl pointer-events-none"
        />

        <motion.div style={{ y: heroY, opacity: heroOpacity }}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative z-10"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-semibold mb-8 border border-emerald-100">
              <motion.span animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>
                <Zap className="w-4 h-4" />
              </motion.span>
              Trusted by 10,000+ learners
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6">
              Transform free time into <br/>
              <span className="gradient-text">New Skills</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
              The fastest way to exchange knowledge and learn from peers. Perfect for developers, students, and ambitious professionals.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link to="/register"
                className="group px-8 py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 transition-all flex items-center gap-2 text-lg shadow-xl shadow-primary-500/30 hover:shadow-primary-500/50 hover:-translate-y-0.5">
                Start Swapping Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/explore"
                className="group px-8 py-3.5 border border-slate-200 bg-white text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2 text-lg shadow-sm hover:shadow-md hover:-translate-y-0.5">
                <Heart className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" /> Explore Community
              </Link>
            </motion.div>

            {/* Stats Cards */}
            <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-6 mb-20">
              <motion.div whileHover={{ y: -4, scale: 1.03 }} transition={{ type: 'spring', stiffness: 300 }}
                className="bg-white border border-slate-100 shadow-md hover:shadow-xl rounded-2xl p-5 flex items-center gap-4 w-64 text-left cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-500/25">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900">14,320</div>
                  <div className="text-sm font-medium text-slate-500">Skills Exchanged</div>
                </div>
              </motion.div>

              <motion.div whileHover={{ y: -4, scale: 1.03 }} transition={{ type: 'spring', stiffness: 300 }}
                className="bg-white border border-slate-100 shadow-md hover:shadow-xl rounded-2xl p-5 flex items-center gap-4 w-64 text-left cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-orange-500/25">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900">10,000+</div>
                  <div className="text-sm font-medium text-slate-500">Happy Users</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero Image */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className="max-w-4xl mx-auto rounded-2xl overflow-hidden border border-slate-100 shadow-2xl shadow-slate-300/40 relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
              <img src="/hero.png" alt="SkillSwap Platform Hero Illustration" className="w-full h-auto object-cover bg-slate-50" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── FEATURES ─────────────── */}
      <section className="py-24 bg-white border-t border-slate-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">Why Choose SkillSwap?</h2>
            <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">Built for learners who value efficiency and simplicity</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid md:grid-cols-3 gap-10"
          >
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="text-left group cursor-pointer"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-6 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary-700 transition-colors">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────── */}
      <section className="py-24 bg-slate-50 border-y border-slate-100 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #059669 1px, transparent 0)', backgroundSize: '40px 40px' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">Simple 3-Step Process</h2>
            <p className="text-lg text-slate-500 font-medium">From idea to organized skill session in minutes</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                variants={itemVariants}
                whileHover={{ y: -6 }}
                className="bg-white rounded-2xl p-10 border border-slate-100 shadow-sm hover:shadow-xl transition-all text-center group relative overflow-hidden"
              >
                {/* Subtle gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 to-secondary-50/0 group-hover:from-primary-50/50 group-hover:to-secondary-50/30 transition-all duration-500" />

                <div className="relative z-10">
                  <motion.div
                    whileHover={{ rotate: [0, -5, 5, 0], scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                    className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-primary-600 flex items-center justify-center text-white text-2xl font-black mb-6 shadow-lg shadow-primary-500/20 group-hover:shadow-xl group-hover:shadow-primary-500/30"
                  >
                    {step.num}
                  </motion.div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── BOTTOM CTA ─────────── */}
      <section className="bg-primary-700 py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-800 to-primary-600" />

        {/* Animated orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-10 left-[10%] w-64 h-64 rounded-full bg-primary-500/20 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 25, 0], scale: [1.1, 1, 1.1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 right-[10%] w-80 h-80 rounded-full bg-secondary-500/10 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-4xl mx-auto text-center px-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-semibold mb-8 backdrop-blur-sm border border-white/20">
            <Check className="w-4 h-4" /> Free forever • No credit card required
          </div>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-6">
            Ready to Transform Your Learning Flow?
          </h2>
          <p className="text-primary-100 text-xl mb-10 font-medium">
            Join thousands of users who have streamlined their skill acquisition process with SkillSwap.
          </p>

          <div className="flex justify-center items-center gap-4">
            <Link to="/register"
              className="group px-8 py-4 bg-white text-primary-700 font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2 text-lg shadow-xl shadow-primary-900/20 hover:shadow-2xl hover:-translate-y-0.5">
              Start Swapping Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-8 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-600 to-primary-500 flex items-center justify-center shadow-sm">
                    <BookOpen className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-slate-800">SkillSwap</span>
            </div>
            <p className="text-sm font-medium text-slate-500">© 2026 SkillSwap. The fastest way to learn new skills.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

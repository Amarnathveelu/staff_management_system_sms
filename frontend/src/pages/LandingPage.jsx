import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal';
import { FormField, Input, Select, FormButton, FormModal } from '../components/FormUI';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    GraduationCap,
    Laptop,
    Award,
    Users,
    CheckCircle2,
    ArrowRight,
    Phone,
    Mail,
    MapPin,
    Calendar,
    Clock,
    Sparkles,
    ShieldCheck,
    ChevronRight,
    Star,
    Briefcase,
    Code2,
    Layers,
    Search,
    Building2,
    ExternalLink,
    HelpCircle,
    BookOpen,
    Send,
    X,
    FileText,
    TrendingUp,
    MonitorCheck,
    Cpu,
    Palette,
    BarChart3,
    LogIn,
    User,
    Copy,
    Check
} from 'lucide-react';

const COURSES = [
    {
        id: 'mern-ai',
        title: 'MERN Stack Web Development with AI',
        category: 'Full Stack',
        icon: Code2,
        duration: '4 Months',
        mode: 'Classroom & Online',
        badge: 'Trending #1',
        description: 'Master building full-stack dynamic web applications with React.js, Node.js, Express, and MongoDB integrated with modern generative AI capabilities.',
        highlights: ['React 19 & Tailwind CSS', 'Node & Express REST APIs', 'MongoDB Atlas & Aggregations', 'AI Copilot Integration & Cloud Deployment'],
        type: 'STUDENT',
        image: 'https://zhahi.in/wp-content/uploads/2024/03/Development-bro.png'
    },
    {
        id: 'ai-ml',
        title: 'AI & Machine Learning Engineering',
        category: 'AI & Data',
        icon: Cpu,
        duration: '4 Months',
        mode: 'Classroom & Online',
        badge: 'High Demand',
        description: 'Master practical machine learning algorithms, deep neural networks, and Python data pipelines to build production-grade intelligent systems.',
        highlights: ['Python & Scikit-Learn', 'TensorFlow & PyTorch', 'Data Preprocessing Pipelines', 'Real-world Model Deployment & APIs'],
        type: 'STUDENT',
        image: 'https://zhahi.in/wp-content/uploads/2024/03/Programming-amico.png'
    },
    {
        id: 'ui-ux',
        title: 'UI & UX Design Masterclass',
        category: 'Design',
        icon: Palette,
        duration: '2.5 Months',
        mode: 'Classroom & Online',
        badge: 'Creative Tech',
        description: 'Design intuitive, human-centered digital experiences using Figma, interactive wireframing, usability heuristics, and scalable design systems.',
        highlights: ['Figma & FigJam Pro', 'User Journey Mapping', 'High-Fidelity Prototyping', 'Design Systems & Usability Audits'],
        type: 'STUDENT',
        image: 'https://zhahi.in/wp-content/uploads/2024/03/App-development-rafiki-1.png'
    },
    {
        id: 'data-analytics',
        title: 'Data Analytics & Power BI',
        category: 'AI & Data',
        icon: BarChart3,
        duration: '3 Months',
        mode: 'Classroom & Online',
        badge: 'Job Ready',
        description: 'Extract, clean, model, and visualize enterprise datasets using advanced SQL queries, Excel analytics, and interactive Microsoft Power BI dashboards.',
        highlights: ['Complex SQL & Data Modeling', 'Interactive Power BI Dashboards', 'Executive Business Storytelling', 'End-to-End Analytics Case Studies'],
        type: 'STUDENT',
        image: 'https://zhahi.in/wp-content/uploads/2024/03/At-the-office-amico.png'
    },
    {
        id: 'digital-marketing-ai',
        title: 'Digital Marketing with AI Tools',
        category: 'Marketing',
        icon: TrendingUp,
        duration: '3 Months',
        mode: 'Classroom & Online',
        badge: 'Growth Track',
        description: 'Accelerate digital customer acquisition using AI-augmented SEO strategies, Google Search & Display Ads, Meta Campaigns, and marketing analytics.',
        highlights: ['Search Engine Optimization (SEO)', 'Meta Ads & Google Performance Max', 'AI Content Workflow Automation', 'Conversion Rate Optimization (CRO)'],
        type: 'STUDENT',
        image: 'https://zhahi.in/wp-content/uploads/2024/03/promotion.png'
    },
    {
        id: 'software-testing',
        title: 'Software Testing & Automation QA',
        category: 'Full Stack',
        icon: MonitorCheck,
        duration: '3 Months',
        mode: 'Classroom & Online',
        badge: 'Placement Focus',
        description: 'Ensure bug-free, high-performance software with rigorous manual test design, Selenium WebDriver automation suites, and Postman API testing.',
        highlights: ['Manual Testing & Agile Sprints', 'Selenium with Java/Python', 'Postman API Automation', 'Jira Defect Lifecycle Management'],
        type: 'STUDENT',
        image: 'https://zhahi.in/wp-content/uploads/2024/03/project-management_1087902.png'
    }
];

const INTERNSHIPS = [
    {
        id: 'intern-web',
        title: 'Full-Stack Web Engineering Lab',
        domain: 'Frontend & Backend Development',
        duration: '3 Months',
        stipend: 'Performance-based',
        tasks: 'Sprint task boards, Git PR reviews, REST APIs, production deployments',
        description: 'Work alongside senior software engineers building real-world SaaS applications, ERP systems, and client software products.',
        badge: 'Live Projects'
    },
    {
        id: 'intern-uiux',
        title: 'Product Design & UX Lab',
        domain: 'UI/UX & Design Systems',
        duration: '3 Months',
        stipend: 'Performance-based',
        tasks: 'Figma components, wireframing, UX user testing, developer handoff',
        description: 'Collaborate on user flows and UI prototypes for consumer web and mobile platforms with real user feedback loops.',
        badge: 'Portfolio Ready'
    },
    {
        id: 'intern-ai',
        title: 'AI & Data Engineering Track',
        domain: 'Machine Learning & Python Analytics',
        duration: '3 Months',
        stipend: 'Performance-based',
        tasks: 'Model fine-tuning, automated scrapers, data pipelines, analytics APIs',
        description: 'Build production data pipelines and integrate predictive models into live software architectures.',
        badge: 'R&D Labs'
    }
];

const TESTIMONIALS = [
    {
        name: 'Tharani',
        role: 'Full Stack Developer',
        company: 'Placed at Leading IT Services',
        text: 'Zhahi Tech Training transformed my technical skills from theoretical knowledge to building real production apps. The 1:1 mentorship and mock interviews directly helped me clear my developer rounds.',
        rating: 5
    },
    {
        name: 'Gowtham',
        role: 'AI & Python Engineer',
        company: 'Placed at Product Tech Firm',
        text: 'The curriculum is truly modern and practical. Working on live projects during the training gave me the exact hands-on experience that tech interviewers look for.',
        rating: 5
    },
    {
        name: 'Monitha',
        role: 'UI/UX Product Designer',
        company: 'Placed at Digital Agency',
        text: 'The UI/UX course and internship allowed me to graduate with a rock-solid Figma portfolio. The team at Zhahi guided me through real product briefs that impressed recruiters.',
        rating: 5
    }
];

const PARTNER_LOGOS = [
    { name: 'TCS', logo: 'https://zhahi.in/wp-content/uploads/2024/03/tcs.jpg' },
    { name: 'Kyle Tech', logo: 'https://zhahi.in/wp-content/uploads/2024/03/kyle-logo.png' },
    { name: 'InkyAnklite', logo: 'https://zhahi.in/wp-content/uploads/2024/03/INKYANKLITE.png' }
];

const LandingPage = () => {
    const { user } = useAuth();
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submissionSuccess, setSubmissionSuccess] = useState(false);
    const [submittedData, setSubmittedData] = useState(null);
    const [copiedRef, setCopiedRef] = useState(false);

    const handleCopyRef = (text) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopiedRef(true);
        setTimeout(() => setCopiedRef(false), 2000);
    };

    // Form state
    const [applicantType, setApplicantType] = useState('STUDENT');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [program, setProgram] = useState('MERN Stack Web Development with AI');
    const [college, setCollege] = useState('');
    const [degree, setDegree] = useState('');
    const [prefMode, setPrefMode] = useState('Offline Classroom');
    const [prefTiming, setPrefTiming] = useState('Morning (9:30 AM - 1:00 PM)');

    const handleOpenEnquiry = (defaultProg = null, type = 'STUDENT') => {
        setApplicantType(type);
        if (defaultProg) setProgram(defaultProg);
        setSubmissionSuccess(false);
        setModalOpen(true);
    };

    const handleEnquirySubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                applicant_type: applicantType,
                full_name: fullName,
                email: email,
                phone: phone,
                course_or_program: program,
                college_or_company: college || null,
                degree_qualification: degree || null,
                preferred_mode: prefMode,
                preferred_timing: prefTiming,
            };

            const res = await api.post('/admissions/enquire', payload);
            setSubmittedData(res.data);
            setSubmissionSuccess(true);
        } catch (err) {
            const msg = err.response?.data?.detail || 'Failed to submit admission enquiry. Please try again.';
            alert(typeof msg === 'string' ? msg : JSON.stringify(msg));
        } finally {
            setSubmitting(false);
        }
    };

    const filteredCourses = selectedCategory === 'ALL'
        ? COURSES
        : COURSES.filter(c => c.category === selectedCategory);



    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-blue-600 selection:text-white">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-[#0B192C]/95 backdrop-blur-md border-b border-slate-800 transition-all">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    {/* Brand Logo & Name */}
                    <Link to="/" className="flex items-center gap-3 no-underline group">
                        <div className="bg-white px-2.5 py-1.5 rounded-xl shadow-md border border-slate-700/60 flex items-center justify-center transition group-hover:shadow-blue-500/20">
                            <img
                                src="/zhahi-logo.png"
                                onError={(e) => { e.currentTarget.src = 'https://zhahi.in/wp-content/uploads/2024/03/ZHAHI-final-LOGO-1.png'; }}
                                alt="Zhahi Tech Training"
                                className="h-7 sm:h-8 w-auto object-contain"
                            />
                        </div>
                        <div className="hidden sm:block">
                            <span className="text-white font-extrabold text-base tracking-tight leading-none block group-hover:text-blue-400 transition">
                                Zhahi Tech Training
                            </span>
                            <span className="text-blue-300 text-xs font-medium tracking-wide">
                                Zhahi Info Tech &bull; Theni
                            </span>
                        </div>
                    </Link>

                    {/* Nav Links */}
                    <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
                        <a href="#programs" className="hover:text-white transition">Programs</a>
                        <a href="#internships" className="hover:text-white transition">Internships</a>
                        <a href="#placements" className="hover:text-white transition">Placements</a>
                        <a href="#campus" className="hover:text-white transition">Campus Life</a>
                        <a href="#contact" className="hover:text-white transition">Contact</a>
                    </nav>

                    {/* Portal Switcher & CTA */}
                    <div className="flex items-center gap-2.5">
                        {/* Only show Student / Intern portals if registered and logged in */}
                        {user && user.role?.name === 'Student' && (
                            <Link
                                to="/student/dashboard"
                                className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-1.5 no-underline"
                            >
                                <GraduationCap className="w-3.5 h-3.5" />
                                <span>Student Portal</span>
                            </Link>
                        )}

                        {user && user.role?.name === 'Intern' && (
                            <Link
                                to="/intern/dashboard"
                                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5 no-underline"
                            >
                                <Laptop className="w-3.5 h-3.5" />
                                <span>Intern Portal</span>
                            </Link>
                        )}

                        {user && user.role?.name === 'HR' && (
                            <Link
                                to="/hr/placements"
                                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md shadow-purple-600/30 transition flex items-center gap-1.5 no-underline"
                            >
                                <Briefcase className="w-3.5 h-3.5" />
                                <span>HR Portal</span>
                            </Link>
                        )}

                        {user && !['Student', 'Intern', 'HR'].includes(user.role?.name) && (
                            <Link
                                to="/dashboard"
                                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5 no-underline"
                            >
                                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                                <span>Console</span>
                            </Link>
                        )}

                        {/* Sign In Icon Button - Navigates directly to Login page */}
                        <Link
                            to="/login"
                            title={user ? `Signed in as ${user.name || user.email || 'User'}` : "Sign In to Portal"}
                            aria-label="Sign In"
                            className="p-2.5 rounded-xl text-slate-200 bg-slate-800 hover:bg-blue-600 hover:text-white border border-slate-700 transition-all shadow-sm flex items-center justify-center cursor-pointer group"
                        >
                            <LogIn className="w-4 h-4 transition-transform group-hover:scale-110" />
                        </Link>

                        <button
                            onClick={() => handleOpenEnquiry()}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-1.5 cursor-pointer"
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Enquire Now</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* HERO SECTION: High Impact SaaS & Academy Visuals */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#0B192C] via-[#0F223D] to-[#0B192C] text-white pt-16 pb-24 lg:pt-20 lg:pb-32">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(37,99,235,0.15),transparent_40%)]" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                            <Reveal direction="down" delay={50} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-blue-500/30 text-blue-300 text-xs font-semibold">
                                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                                <span>Premier IT &amp; AI Training Institute in Theni with Placement Support</span>
                            </Reveal>

                            <Reveal direction="up" delay={150} as="h1" className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
                                Boost Up Your Career Through{' '}
                                <span className="bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
                                    Enlightening Tech Education
                                </span>
                            </Reveal>

                            <Reveal direction="up" delay={250} as="p" className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                                Empowering students and aspiring engineers with hands-on corporate project training, industry-recognized certificates, and dedicated HR placement assistance across MERN Stack, AI/ML, UI/UX, and Data Analytics.
                            </Reveal>

                            {/* Key Value Prop Pills */}
                            <Reveal direction="up" delay={350} className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 text-xs font-medium text-slate-300">
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Hands-On Capstone Projects</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>100% Placement Guidance</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Industry Mentorship</span>
                                </div>
                            </Reveal>

                            {/* Action Buttons */}
                            <Reveal direction="up" delay={450} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-4">
                                <button
                                    onClick={() => handleOpenEnquiry()}
                                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Book Free Counseling / Admission</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                                <a
                                    href="#programs"
                                    className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/20 transition flex items-center justify-center gap-2 no-underline"
                                >
                                    <BookOpen className="w-4 h-4 text-blue-300" />
                                    <span>Explore Trending Courses</span>
                                </a>
                            </Reveal>

                            {/* Contact Hotline Quick Bar */}
                            <Reveal direction="up" delay={550} className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-400">
                                <div className="flex items-center gap-2">
                                    <Phone className="w-3.5 h-3.5 text-blue-400" />
                                    <span>Admissions: <b>+91 81228 11818</b></span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-blue-400" />
                                    <span>Campus: Bungalowmedu, Theni, Tamil Nadu</span>
                                </div>
                            </Reveal>
                        </div>

                        {/* Hero Graphic / Interactive Card */}
                        <div className="lg:col-span-5 relative flex justify-center">
                            <Reveal direction="right" delay={250} className="relative w-full max-w-md">
                                <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur-lg opacity-30" />
                                <div className="relative bg-[#0F223D] border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5">
                                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                                                <GraduationCap className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-sm text-white">Zhahi Academic Hub</h3>
                                                <p className="text-[11px] text-slate-400">Next Cohort Admissions Open</p>
                                            </div>
                                        </div>
                                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                            Active
                                        </span>
                                    </div>

                                    <img
                                        src="https://zhahi.in/wp-content/uploads/2024/03/Programming-amico.png"
                                        alt="Programming Education"
                                        className="w-full h-48 object-contain my-2 filter drop-shadow-md"
                                    />

                                    {/* Quick Snapshot Metrics */}
                                    <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-center">
                                        <div>
                                            <p className="text-lg font-bold text-white">500+</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Trained</p>
                                        </div>
                                        <div className="border-x border-slate-800">
                                            <p className="text-lg font-bold text-blue-400">95%</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Placement</p>
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-emerald-400">45+</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Partners</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleOpenEnquiry('MERN Stack Web Development with AI')}
                                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition cursor-pointer flex items-center justify-center gap-2"
                                    >
                                        <Send className="w-3.5 h-3.5" />
                                        <span>Apply for Next Cohort</span>
                                    </button>
                                </div>
                            </Reveal>
                        </div>
                    </div>
                </div>
            </section>

            {/* SERVICES & CORE PILLARS SECTION */}
            <section className="py-16 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Reveal className="text-center max-w-2xl mx-auto mb-12">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                            Our Key Pillars
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
                            Comprehensive Career Guidance &amp; Training Services
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Designed to meet demanding software corporate expectations with live real-time experience
                        </p>
                    </Reveal>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Reveal direction="scale" delay={100} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group">
                            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-800 mb-4 group-hover:bg-blue-600 group-hover:text-white transition">
                                <Code2 className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-base text-slate-900 mb-1">Job Oriented Training</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Complete technology training from basics to full stack development with real codebases and capstones.
                            </p>
                        </Reveal>

                        <Reveal direction="scale" delay={200} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group">
                            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-800 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition">
                                <Building2 className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-base text-slate-900 mb-1">Corporate In-Plant Training</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Industrial exposure programs conducted directly for colleges and emerging IT engineers.
                            </p>
                        </Reveal>

                        <Reveal direction="scale" delay={300} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group">
                            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-800 mb-4 group-hover:bg-purple-600 group-hover:text-white transition">
                                <Briefcase className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-base text-slate-900 mb-1">Placement Support Cell</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Dedicated HR drives, resume review workshops, aptitude tests, and direct corporate interview calls.
                            </p>
                        </Reveal>

                        <Reveal direction="scale" delay={400} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group">
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800 mb-4 group-hover:bg-emerald-600 group-hover:text-white transition">
                                <Laptop className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-base text-slate-900 mb-1">Engineering Internships</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Sprint-based engineering workspaces with sprint boards, code PR reviews, and lab certificates.
                            </p>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* REAL CAMPUS & LAB ENVIRONMENT SECTION */}
            <section id="campus" className="py-20 bg-slate-100/70 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                        <Reveal direction="left">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                                Hands-On Lab Culture
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2.5 tracking-tight">
                                Life at Zhahi Tech Training Campus
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                                High-speed development workstations, collaborative project pods, and personalized mentorship in Theni
                            </p>
                        </Reveal>
                        <Reveal direction="right">
                            <button
                                onClick={() => handleOpenEnquiry()}
                                className="px-4 py-2.5 rounded-xl bg-[#0B192C] text-white text-xs font-semibold hover:bg-blue-900 transition flex items-center gap-1.5 w-fit shadow-md shadow-slate-900/10 cursor-pointer"
                            >
                                <span>Schedule Campus Visit</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </Reveal>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Card 1: High-Speed Development Workstations */}
                        <Reveal direction="up" delay={100} className="group rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
                            <div className="relative h-60 overflow-hidden bg-slate-900">
                                <img
                                    src="/campus/workstations.jpg"
                                    onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80'; }}
                                    alt="High-Speed Development Workstations"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />
                                <span className="absolute top-3 left-3 bg-[#0B192C]/90 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1.5 shadow-sm">
                                    <MonitorCheck className="w-3.5 h-3.5 text-blue-400" />
                                    <span>Workstation Labs</span>
                                </span>
                                <span className="absolute bottom-3 left-3 text-white/90 text-[11px] font-medium tracking-wide">
                                    Dual Displays &bull; High-Speed Workstations
                                </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                                        Interactive Classroom Training
                                    </h3>
                                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                        High-performance development machines configured with React, Node.js, Python, MongoDB, and AI copilots for deep real-time coding sessions.
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 mt-4">
                                        {['Multi-Monitor Setups', 'Gigabit Fiber', 'Modern IDEs & Copilot'].map((tag, idx) => (
                                            <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                                    <span className="flex items-center gap-1 text-emerald-600">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        100% Practical
                                    </span>
                                    <span>Theni Tech Campus</span>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 2: Collaborative Project Pods */}
                        <Reveal direction="up" delay={250} className="group rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
                            <div className="relative h-60 overflow-hidden bg-slate-900">
                                <img
                                    src="/campus/collaboration_lab.jpg"
                                    onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80'; }}
                                    alt="Collaborative Project Pods"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />
                                <span className="absolute top-3 left-3 bg-[#0B192C]/90 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1.5 shadow-sm">
                                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Project Pods</span>
                                </span>
                                <span className="absolute bottom-3 left-3 text-white/90 text-[11px] font-medium tracking-wide">
                                    Agile Sprints &bull; Team Hackathons
                                </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                                        Team Collaboration &amp; Hackathons
                                    </h3>
                                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                        Students work in collaborative pods simulating real IT company sprint cycles, performing GitHub pull requests, CI/CD, and peer reviews.
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 mt-4">
                                        {['Agile Scrum Teams', 'GitHub PR Reviews', 'Live Deployments'].map((tag, idx) => (
                                            <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                                    <span className="flex items-center gap-1 text-blue-600">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Industry Workflows
                                    </span>
                                    <span>Sprint Pods Area</span>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 3: Personalized Mentorship */}
                        <Reveal direction="up" delay={400} className="group rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
                            <div className="relative h-60 overflow-hidden bg-slate-900">
                                <img
                                    src="/campus/mentorship_lab.jpg"
                                    onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1531545514256-b1400bc00f31?auto=format&fit=crop&w=800&q=80'; }}
                                    alt="Personalized Mentorship"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />
                                <span className="absolute top-3 left-3 bg-[#0B192C]/90 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1.5 shadow-sm">
                                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                    <span>1:1 Mentorship</span>
                                </span>
                                <span className="absolute bottom-3 left-3 text-white/90 text-[11px] font-medium tracking-wide">
                                    Personal Guidance &bull; Mock Interviews
                                </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                                        1-on-1 Doubt Clarification
                                    </h3>
                                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                        Continuous personal guidance ensuring every student masters complex full-stack concepts, DSA problem solving, and technical interview readiness.
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 mt-4">
                                        {['Dedicated Tech Leads', 'Architecture Guidance', 'Mock Interviews'].map((tag, idx) => (
                                            <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                                    <span className="flex items-center gap-1 text-purple-600">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Senior Faculty
                                    </span>
                                    <span>Daily Office Hours</span>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* TRENDING COURSES CATALOG */}
            <section id="programs" className="py-16 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Reveal className="text-center max-w-2xl mx-auto mb-10">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                            Academic Curriculum
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
                            Industry-Aligned Career Courses
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Updated for 2026 demands with modern tools, AI copilots, and end-to-end project deployment
                        </p>
                    </Reveal>

                    {/* Filter Pills */}
                    <Reveal delay={150} className="flex flex-wrap items-center justify-center gap-2 mb-10">
                        {['ALL', 'Full Stack', 'AI & Data', 'Design', 'Marketing'].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                    selectedCategory === cat
                                        ? 'bg-[#0B192C] text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {cat === 'ALL' ? 'All Courses' : cat}
                            </button>
                        ))}
                    </Reveal>

                    {/* Course Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCourses.map((c, idx) => {
                            const IconComponent = c.icon;
                            return (
                                <Reveal
                                    key={c.id}
                                    direction="scale"
                                    delay={((idx % 3) + 1) * 120}
                                    className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-blue-400 hover:shadow-lg transition-all"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700">
                                                <IconComponent className="w-6 h-6" />
                                            </div>
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                                                {c.badge}
                                            </span>
                                        </div>

                                        <h3 className="font-bold text-base text-slate-900 leading-snug">{c.title}</h3>
                                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">{c.description}</p>

                                        {/* Meta Tags */}
                                        <div className="flex items-center gap-4 py-3 my-3 border-y border-slate-100 text-[11px] text-slate-600 font-medium">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5 text-blue-600" />
                                                <span>{c.duration}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MonitorCheck className="w-3.5 h-3.5 text-blue-600" />
                                                <span>{c.mode}</span>
                                            </div>
                                        </div>

                                        {/* Syllabus Highlights */}
                                        <div className="space-y-1.5">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">What you will master:</p>
                                            {c.highlights.map((h, i) => (
                                                <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                    <span>{h}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <button
                                            onClick={() => handleOpenEnquiry(c.title, 'STUDENT')}
                                            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                            <span>Enquire for Syllabus &amp; Fee</span>
                                        </button>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* INTERNSHIP & R&D LABS SECTION */}
            <section id="internships" className="py-16 bg-[#0B192C] text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Reveal className="text-center max-w-2xl mx-auto mb-12">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-300 bg-blue-950 px-3 py-1 rounded-full border border-blue-800">
                            Engineering Lab Tracks
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                            Join Our Corporate Internship Program
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                            Experience real agile sprints, Git reviews, and production systems under the direct mentorship of Zhahi Info Tech engineers
                        </p>
                    </Reveal>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {INTERNSHIPS.map((item, idx) => (
                            <Reveal
                                key={item.id}
                                direction="up"
                                delay={(idx + 1) * 150}
                                className="bg-[#0F223D] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-500/50 transition-all shadow-xl"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-900/60 text-blue-300 border border-blue-700">
                                            {item.badge}
                                        </span>
                                        <span className="text-xs text-slate-400 font-medium">{item.duration}</span>
                                    </div>

                                    <h3 className="font-bold text-base text-white">{item.title}</h3>
                                    <p className="text-xs text-blue-300 font-medium mt-0.5">{item.domain}</p>
                                    <p className="text-xs text-slate-300 mt-3 leading-relaxed">{item.description}</p>

                                    <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80 my-4 text-xs space-y-1">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Day-to-day Workspace:</p>
                                        <p className="text-slate-300 text-[11px]">{item.tasks}</p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleOpenEnquiry(item.title, 'INTERN')}
                                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <span>Apply for Internship</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* PLACEMENTS & PARTNER COMPANIES */}
            <section id="placements" className="py-16 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Reveal className="text-center max-w-2xl mx-auto mb-10">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                            Where Our Students Work
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
                            Top Corporate &amp; IT Hiring Partners
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Graduates from Zhahi are recruited across prestigious technology companies and fast-growing software firms
                        </p>
                    </Reveal>

                    {/* Partner logos */}
                    <Reveal delay={150} className="flex flex-wrap items-center justify-center gap-8 py-4">
                        {PARTNER_LOGOS.map((p, idx) => (
                            <div key={idx} className="p-4 bg-white rounded-2xl border border-slate-200/90 flex items-center justify-center w-40 h-20 shadow-xs hover:shadow-md hover:scale-105 transition-all">
                                <img src={p.logo} alt={p.name} className="max-h-12 max-w-full object-contain" />
                            </div>
                        ))}
                    </Reveal>

                    {/* Testimonials */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                        {TESTIMONIALS.map((t, idx) => {
                            const direction = idx === 0 ? 'left' : idx === 1 ? 'up' : 'right';
                            return (
                                <Reveal
                                    key={idx}
                                    direction={direction}
                                    delay={(idx + 1) * 120}
                                    className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between hover:border-blue-300 hover:shadow-md transition-all"
                                >
                                    <div>
                                        <div className="flex items-center gap-1 text-amber-500 mb-3">
                                            {[...Array(t.rating)].map((_, i) => (
                                                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                                            ))}
                                        </div>
                                        <p className="text-xs text-slate-700 italic leading-relaxed">
                                            "{t.text}"
                                        </p>
                                    </div>
                                    <div className="pt-4 mt-4 border-t border-slate-200/60 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#0B192C] text-white font-bold text-xs flex items-center justify-center">
                                            {t.name[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                                            <p className="text-[11px] text-blue-700 font-medium">{t.role} &bull; {t.company}</p>
                                        </div>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ADMISSION ENQUIRY MODAL */}
            <FormModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Admission & Enrollment Desk"
                subtitle="Zhahi Tech Training • Official Application Registration"
                icon={GraduationCap}
                badge={applicantType === 'STUDENT' ? 'Student Course' : 'Corporate Intern'}
                maxWidth="max-w-2xl"
            >
                {!submissionSuccess ? (
                    <form onSubmit={handleEnquirySubmit} className="p-6 space-y-5 text-xs">
                        {/* Applicant Track Selector */}
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-700">Choose Your Learning Track *</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setApplicantType('STUDENT')}
                                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                                        applicantType === 'STUDENT'
                                            ? 'bg-blue-50/80 border-blue-600 text-blue-950 ring-2 ring-blue-600/15 shadow-xs'
                                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${applicantType === 'STUDENT' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                            <GraduationCap className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-xs">Student Course</p>
                                            <p className="text-[10px] text-slate-500">MERN, AI, UI/UX, Analytics</p>
                                        </div>
                                    </div>
                                    {applicantType === 'STUDENT' && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setApplicantType('INTERN')}
                                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                                        applicantType === 'INTERN'
                                            ? 'bg-emerald-50/80 border-emerald-600 text-emerald-950 ring-2 ring-emerald-600/15 shadow-xs'
                                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${applicantType === 'INTERN' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                            <Briefcase className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-xs">Corporate Intern</p>
                                            <p className="text-[10px] text-slate-500">Live Project Sprints & Labs</p>
                                        </div>
                                    </div>
                                    {applicantType === 'INTERN' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                                </button>
                            </div>
                        </div>

                        {/* Section 1: Candidate Contact Info */}
                        <div className="space-y-3 pt-2">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">1. Candidate Contact Information</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Full Legal Name" required icon={User}>
                                    <Input
                                        type="text"
                                        required
                                        hasIcon
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="e.g. Pugazhenthi Gopal"
                                    />
                                </FormField>
                                <FormField label="Email Address" required icon={Mail}>
                                    <Input
                                        type="email"
                                        required
                                        hasIcon
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="WhatsApp / Phone Number" required icon={Phone}>
                                    <Input
                                        type="tel"
                                        required
                                        hasIcon
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+91 81228 11818"
                                    />
                                </FormField>
                                <FormField label="Selected Program / Track" required icon={GraduationCap}>
                                    <Select
                                        hasIcon
                                        value={program}
                                        onChange={(e) => setProgram(e.target.value)}
                                    >
                                        {applicantType === 'STUDENT' ? (
                                            COURSES.map(c => <option key={c.id} value={c.title}>{c.title}</option>)
                                        ) : (
                                            INTERNSHIPS.map(i => <option key={i.id} value={i.title}>{i.title}</option>)
                                        )}
                                    </Select>
                                </FormField>
                            </div>
                        </div>

                        {/* Section 2: Educational Background & Preferences */}
                        <div className="space-y-3 pt-2 border-t border-slate-100">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">2. Education &amp; Batch Preferences</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="College / Institution" icon={Building2}>
                                    <Input
                                        type="text"
                                        hasIcon
                                        value={college}
                                        onChange={(e) => setCollege(e.target.value)}
                                        placeholder="e.g. CPA College / Anna Univ"
                                    />
                                </FormField>
                                <FormField label="Degree & Year of Passing" icon={Award}>
                                    <Input
                                        type="text"
                                        hasIcon
                                        value={degree}
                                        onChange={(e) => setDegree(e.target.value)}
                                        placeholder="e.g. B.E CSE / B.Sc / BCA (2025)"
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Preferred Training Mode" icon={MonitorCheck}>
                                    <Select
                                        hasIcon
                                        value={prefMode}
                                        onChange={(e) => setPrefMode(e.target.value)}
                                    >
                                        <option value="Offline Classroom">Offline Classroom (Theni Campus)</option>
                                        <option value="Online Live Sessions">Online Live Interactive</option>
                                        <option value="Hybrid Mode">Hybrid (Weekend Labs)</option>
                                    </Select>
                                </FormField>
                                <FormField label="Preferred Batch Timing" icon={Clock}>
                                    <Select
                                        hasIcon
                                        value={prefTiming}
                                        onChange={(e) => setPrefTiming(e.target.value)}
                                    >
                                        <option value="Morning (9:30 AM - 1:00 PM)">Morning (9:30 AM - 1:00 PM)</option>
                                        <option value="Evening (5:30 PM - 8:00 PM)">Evening (5:30 PM - 8:00 PM)</option>
                                        <option value="Weekend Special (Sat & Sun)">Weekend Special (Sat &amp; Sun)</option>
                                    </Select>
                                </FormField>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                            <FormButton
                                type="button"
                                variant="secondary"
                                onClick={() => setModalOpen(false)}
                            >
                                Cancel
                            </FormButton>
                            <FormButton
                                type="submit"
                                variant="blue"
                                loading={submitting}
                                icon={Send}
                            >
                                Submit Admission Enquiry
                            </FormButton>
                        </div>
                    </form>
                ) : (
                    <div className="p-8 text-center space-y-5">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-100">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <div className="space-y-1.5">
                            <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                                Enquiry Registered Successfully!
                            </h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                                Thank you, <b className="text-slate-800">{submittedData?.full_name}</b>. Your application for <b className="text-slate-800">{submittedData?.course_or_program}</b> has been received by our Theni admissions desk.
                            </p>
                        </div>

                        {submittedData?.enquiry_no && (
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center justify-between max-w-md mx-auto">
                                <div className="text-left">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Application Number</span>
                                    <span className="font-mono font-bold text-sm text-blue-900">{submittedData.enquiry_no}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleCopyRef(submittedData.enquiry_no)}
                                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 cursor-pointer"
                                >
                                    {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                                    <span>{copiedRef ? 'Copied!' : 'Copy'}</span>
                                </button>
                            </div>
                        )}

                        <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 text-left max-w-md mx-auto text-xs space-y-2">
                            <span className="font-bold text-blue-900 block text-[11px] uppercase tracking-wider">Next Steps:</span>
                            <p className="text-slate-600 text-[11px] leading-relaxed">
                                1. Our academic counselor will call you at <b>{phone}</b> to share batch schedules, syllabus brochure, and fee payment details.
                            </p>
                            <p className="text-slate-600 text-[11px] leading-relaxed">
                                2. Once verified, your personalized Student/Intern Portal login credentials will be generated.
                            </p>
                        </div>

                        <FormButton
                            type="button"
                            variant="primary"
                            onClick={() => setModalOpen(false)}
                            className="min-w-[120px]"
                        >
                            Done
                        </FormButton>
                    </div>
                )}
            </FormModal>

            {/* HIGH-GRADE FOOTER */}
            <footer id="contact" className="bg-[#0B192C] text-slate-300 border-t border-slate-800 pt-16 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        {/* Column 1: Brand Info */}
                        <Reveal delay={100} className="space-y-4">
                            <div className="bg-white px-3 py-1.5 rounded-xl inline-flex items-center justify-center shadow-md border border-slate-700/60">
                                <img
                                    src="/zhahi-logo.png"
                                    onError={(e) => { e.currentTarget.src = 'https://zhahi.in/wp-content/uploads/2024/03/ZHAHI-final-LOGO-1.png'; }}
                                    alt="Zhahi Tech Training"
                                    className="h-8 w-auto object-contain"
                                    loading="lazy"
                                />
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Zhahi Tech Training &amp; Zhahi Info Tech &bull; Leading technology education and software development institute empowering youth with high-impact software careers.
                            </p>
                        </Reveal>

                        {/* Column 2: Quick Links */}
                        <Reveal delay={200} className="space-y-3">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Quick Portals</h4>
                            <ul className="space-y-2 text-xs">
                                <li><Link to="/student/login" className="hover:text-blue-300 transition">Student Learning Portal</Link></li>
                                <li><Link to="/intern/login" className="hover:text-blue-300 transition">Intern Workspace Portal</Link></li>
                                <li><Link to="/login" className="hover:text-blue-300 transition">Staff, HR &amp; Admin Console</Link></li>
                            </ul>
                        </Reveal>

                        {/* Column 3: Popular Courses */}
                        <Reveal delay={300} className="space-y-3">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Programs</h4>
                            <ul className="space-y-2 text-xs">
                                <li><a href="#programs" className="hover:text-blue-300 transition">MERN Full Stack Web Development</a></li>
                                <li><a href="#programs" className="hover:text-blue-300 transition">Python AI &amp; Machine Learning</a></li>
                                <li><a href="#programs" className="hover:text-blue-300 transition">UI &amp; UX Product Design</a></li>
                                <li><a href="#programs" className="hover:text-blue-300 transition">Data Analytics &amp; Power BI</a></li>
                            </ul>
                        </Reveal>

                        {/* Column 4: Contact & Campus */}
                        <Reveal delay={400} className="space-y-3">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Campus Address</h4>
                            <div className="text-xs text-slate-400 space-y-2">
                                <p className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                                    <span>Zhahi Tech Training, Bungalowmedu, Theni, Tamil Nadu 625531</span>
                                </p>
                                <p className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                                    <span>+91 81228 11818 / +91 81229 75751</span>
                                </p>
                                <p className="flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                                    <span>info@zhahi.in</span>
                                </p>
                            </div>
                        </Reveal>
                    </div>

                    <Reveal delay={500} className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
                        <p>&copy; {new Date().getFullYear()} Zhahi Tech Training &amp; Zhahi Info Tech. All rights reserved.</p>
                    </Reveal>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;

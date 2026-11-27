import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
    GraduationCap,
    Users,
    BookOpen,
    CreditCard,
    CalendarCheck,
    UserPlus,
    Building2,
    Briefcase,
    Activity,
    CheckCircle2,
    ArrowUpRight,
    TrendingUp,
    ShieldCheck
} from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, trend, iconColor, bgAccent }) => (
    <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:border-blue-300 hover:shadow-md transition-all">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{label}</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">{value}</p>
                {trend && (
                    <p className={`text-xs mt-2 font-medium flex items-center gap-1 ${trend.up ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {trend.up && <TrendingUp className="w-3.5 h-3.5" />}
                        <span>{trend.text}</span>
                    </p>
                )}
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bgAccent || 'bg-blue-50'} ${iconColor || 'text-blue-700'}`}>
                <Icon className="w-5 h-5" />
            </div>
        </div>
    </div>
);

const ActivityRow = ({ text, time }) => (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0 text-xs">
        <div className="w-2 h-2 rounded-full flex-shrink-0 bg-blue-600" />
        <p className="text-slate-700 flex-1 font-medium">{text}</p>
        <span className="text-slate-400 text-[11px]">{time}</span>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [counts, setCounts] = useState({
        students: 0,
        staff: 1,
        courses: 0,
        fees: 0
    });

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                const [studRes, staffRes, courseRes] = await Promise.all([
                    api.get('/students/?limit=1').catch(() => ({ data: { total: 0 } })),
                    api.get('/staff/?limit=1').catch(() => ({ data: { total: 1 } })),
                    api.get('/courses/?limit=1').catch(() => ({ data: { total: 0 } }))
                ]);
                setCounts({
                    students: studRes.data?.total ?? (Array.isArray(studRes.data) ? studRes.data.length : 0),
                    staff: staffRes.data?.total ?? (Array.isArray(staffRes.data) ? staffRes.data.length : 1),
                    courses: courseRes.data?.total ?? (Array.isArray(courseRes.data) ? courseRes.data.length : 0),
                    fees: 0
                });
            } catch {
                // silent fallback
            }
        };
        fetchOverview();
    }, []);

    const stats = [
        {
            icon: GraduationCap,
            label: 'Total Students',
            value: counts.students,
            iconColor: 'text-blue-700',
            bgAccent: 'bg-blue-50',
            trend: { up: true, text: 'Active enrollments' }
        },
        {
            icon: Users,
            label: 'Faculty & Staff',
            value: counts.staff,
            iconColor: 'text-emerald-700',
            bgAccent: 'bg-emerald-50',
            trend: { up: true, text: 'Faculty verified' }
        },
        {
            icon: BookOpen,
            label: 'Active Courses',
            value: counts.courses,
            iconColor: 'text-indigo-700',
            bgAccent: 'bg-indigo-50',
            trend: { up: true, text: 'Current tracks' }
        },
        {
            icon: CreditCard,
            label: 'Fee Clearances',
            value: '₹' + counts.fees.toLocaleString('en-IN'),
            iconColor: 'text-amber-700',
            bgAccent: 'bg-amber-50',
            trend: { up: true, text: 'This billing cycle' }
        },
    ];

    const activities = [
        { text: 'ERP System running smoothly on Zhahi High-Performance Cluster', time: 'Just now' },
        { text: 'Academic course syllabus and lab materials up to date', time: 'Today' },
        { text: 'Placement & Approvals gate active for Student / Intern verification', time: 'Active' },
    ];

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Welcome Banner - Minimalist Navy Theme */}
            <div className="bg-gradient-to-r from-[#0B192C] via-[#1E293B] to-[#0B192C] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-950/20 relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold mb-3">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                            <span>{user?.role?.name || 'Administrator'} Console</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                            Welcome back, {user?.first_name || 'Admin'}!
                        </h2>
                        <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                            Here is the central operational overview of Zhahi Tech Training &amp; Zhahi Info Tech cohorts today.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/admissions"
                            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm transition shadow-md no-underline flex items-center gap-2"
                        >
                            <GraduationCap className="w-4 h-4" />
                            <span>Admissions Hub</span>
                        </Link>
                        <Link
                            to="/admin/placements"
                            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm transition border border-white/20 no-underline flex items-center gap-2"
                        >
                            <Briefcase className="w-4 h-4" />
                            <span>Placement Support</span>
                        </Link>
                    </div>
                </div>

                <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl" />
                <div className="absolute right-40 -top-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-xl" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <StatCard key={stat.label} {...stat} />
                ))}
            </div>

            {/* Lower Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80">
                    <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-600" />
                            <span>System &amp; Cohort Operations</span>
                        </h3>
                        <span className="text-[11px] text-slate-400 font-medium">Real-time status</span>
                    </div>
                    <div className="space-y-1">
                        {activities.map((a, i) => <ActivityRow key={i} {...a} />)}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80">
                    <h3 className="font-bold text-sm text-slate-900 mb-4 border-b border-slate-100 pb-3">
                        Operational Shortcuts
                    </h3>
                    <div className="flex flex-col gap-2.5">
                        {[
                            { label: 'Enroll New Student', icon: GraduationCap, path: '/students' },
                            { label: 'Register Faculty / Staff', icon: Users, path: '/staff' },
                            { label: 'Configure Course Tracks', icon: BookOpen, path: '/courses' },
                            { label: 'Record Batch Attendance', icon: CalendarCheck, path: '/attendance' },
                            { label: 'Review Approvals & Verification', icon: ShieldCheck, path: '/admin/approvals' },
                        ].map((action) => {
                            const ActionIcon = action.icon;
                            return (
                                <Link
                                    key={action.label}
                                    to={action.path}
                                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-100 text-xs font-semibold text-slate-700 hover:text-blue-900 transition-all no-underline"
                                >
                                    <div className="flex items-center gap-3">
                                        <ActionIcon className="w-4 h-4 text-slate-500" />
                                        <span>{action.label}</span>
                                    </div>
                                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

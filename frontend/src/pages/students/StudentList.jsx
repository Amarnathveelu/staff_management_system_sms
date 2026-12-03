import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
    GraduationCap,
    Edit3,
    X,
    AlertCircle,
    Upload,
    Plus,
    Trash2,
    Search
} from 'lucide-react';

/* ─────────────────── Shared helpers ────────────────────── */
const SelectOrType = ({ name, value, onChange, options, placeholder, required }) => {
    const safeValue = value || '';
    const isCustom = safeValue && !options.includes(safeValue);

    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 tracking-tight">
                {placeholder || name} {required && <span className="text-rose-500 font-bold">*</span>}
            </label>
            <div className="relative">
                <select
                    value={isCustom ? '__custom__' : (value || '')}
                    onChange={e => {
                        if (e.target.value === '__custom__') {
                            onChange({ target: { name, value: '', type: 'text' } });
                        } else {
                            onChange({ target: { name, value: e.target.value, type: 'text' } });
                        }
                    }}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 transition shadow-2xs"
                >
                    <option value="">Select or type below</option>
                    {options.map(o => <option key={o} value={o}>{o}</option>)}
                    {isCustom && <option value="__custom__">{safeValue}</option>}
                    <option value="__custom__">Other (type custom)...</option>
                </select>
            </div>
            {(isCustom || !safeValue) && (
                <input
                    type="text"
                    name={name}
                    value={safeValue}
                    onChange={onChange}
                    placeholder={placeholder || 'Type qualification...'}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 transition shadow-2xs mt-1"
                />
            )}
        </div>
    );
};
const Field = ({ label, name, type = 'text', value, onChange, required = true, placeholder, rows, children }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-700 tracking-tight">
            {label} {required && <span className="text-rose-500 font-bold">*</span>}
        </label>
        {children || (rows ? (
            <textarea name={name} value={value} onChange={onChange} required={required} rows={rows} placeholder={placeholder}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 resize-none transition shadow-2xs" />
        ) : (
            <input type={type} name={name} value={value} onChange={onChange} required={required} placeholder={placeholder}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15 transition shadow-2xs" />
        ))}
    </div>
);

/* ─────────────────── Add Student Modal ──────────────────── */
const AddStudentModal = ({ open, onClose, onSuccess }) => {
    const empty = {
        name: '',
        date_of_birth: '',
        mobile_no: '',
        email: '',
        institute_name: '',
        work_experience: '',
        qualification: '',
        year_of_completion: '',
        address: '',
        joining_date: '',
        batch: '',
        mode: '',
        course_name: '',
        time: '',
        english: '',
        certificate_no: '',
        issue_date: '',
        collected_date: '',
        status: 'Current',
        payment_type: 'monthly',
        total_fees: '',
        paid_fees: '',
        proof: {
            photo: false,
            aadhar: false,
            student_proof: false,
        },
    };
    const [form, setForm] = useState(empty);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) {
            setForm(empty);
            setError('');
        }
    }, [open]);

    const hc = e => {
        const { name, type, value, checked } = e.target;
        if (type === 'checkbox') {
            setForm(prev => ({
                ...prev,
                proof: {
                    ...prev.proof,
                    [name]: checked,
                },
            }));
            return;
        }
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const payload = { ...form };

        // Optional string fields — send null instead of ""
        ['institute_name','work_experience','qualification','english',
         'certificate_no'].forEach(k => {
            if (payload[k] === '') payload[k] = null;
        });

        // Time field — backend expects "HH:MM:SS" or null
        if (payload.time === '' || payload.time === null || payload.time === undefined) {
            payload.time = null;
        } else if (payload.time && payload.time.length === 5) {
            // "HH:MM" → "HH:MM:SS"
            payload.time = payload.time + ':00';
        }

        // Optional date fields — send null instead of ""
        ['issue_date', 'collected_date'].forEach(k => {
            if (payload[k] === '') payload[k] = null;
        });

        // Optional number field
        payload.year_of_completion = form.year_of_completion
            ? Number(form.year_of_completion)
            : null;


        try {
            await api.post('/students/', payload);
            onSuccess();
        } catch (err) {
            const d = err.response?.data?.detail;
            if (Array.isArray(d)) {
                const msgs = d.map(x => `${x.loc?.slice(-1)[0]}: ${x.msg}`).join(' | ');
                setError(msgs);
            } else {
                setError(typeof d === 'string' ? d : 'Failed to create student. Please check the form.');
            }
        } finally {
            setLoading(false);
        }
    };


    if (!open) return null;

    return (
        <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                            <GraduationCap className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#0B192C]">Admission Form</h2>
                            <p className="text-slate-500 text-xs mt-0.5">Collect admission details for the incoming batch.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <form id="add-student-form" onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Name" name="name" value={form.name} onChange={hc} placeholder="Arjun Sharma" />
                        <Field label="Date of Birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={hc} />
                        <Field label="Mobile Number" name="mobile_no" type="tel" value={form.mobile_no} onChange={hc} placeholder="+91 98765 43210" />
                        <Field label="Email ID" name="email" type="email" value={form.email} onChange={hc} placeholder="student@example.com" />
                        <Field label="College / School Name" name="institute_name" value={form.institute_name} onChange={hc} placeholder="St. Xavier's College" />
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Work Experience</label>
                            <select name="work_experience" value={form.work_experience} onChange={hc} required
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select experience</option>
                                <option>Fresher</option>
                                <option>0-1 Year</option>
                                <option>1-2 Years</option>
                                <option>2-5 Years</option>
                                <option>5+ Years</option>
                            </select>
                        </div>
                        <SelectOrType name="qualification" value={form.qualification} onChange={hc} required
                            options={['SSLC', 'HSC', 'Diploma', 'UG', 'PG', 'PhD', 'B.E', 'B.Tech', 'M.E', 'M.Tech', 'BCA', 'MCA', 'BSc', 'MSc', 'BBA', 'MBA']}
                            placeholder="Educational Qualification" />
                        <Field label="Year of Completion" name="year_of_completion" type="number" value={form.year_of_completion} onChange={hc} required={false} placeholder="2025" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Joining Date" name="joining_date" type="date" value={form.joining_date} onChange={hc} />
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Batch</label>
                            <select name="batch" value={form.batch} onChange={hc} required
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select batch</option>
                                <option>Morning</option>
                                <option>Evening</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Mode</label>
                            <select name="mode" value={form.mode} onChange={hc} required
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select mode</option>
                                <option>Online</option>
                                <option>Offline</option>
                                <option>Hybrid</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Course Name</label>
                            <select name="course_name" value={form.course_name} onChange={hc} required
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select course</option>
                                <option>Python Full Stack</option>
                                <option>AI Full Stack</option>
                                <option>Digital Marketing Full Stack</option>
                                <option>MERN Stack</option>
                                <option>Data Analist</option>
                                <option>AI & ML</option>
                                <option>UI/UX</option>
                                <option>Embedded Systems</option>
                            </select>
                        </div>
                        <Field label="Time" name="time" type="time" value={form.time} onChange={hc} required={false} />
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">English</label>
                            <select name="english" value={form.english} onChange={hc} required={false}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select</option>
                                <option>Yes</option>
                                <option>No</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Certificate Number" name="certificate_no" value={form.certificate_no} onChange={hc} required={false} placeholder="Optional" />
                        <Field label="Issue Date" name="issue_date" type="date" value={form.issue_date} onChange={hc} required={false} />
                        <Field label="Collected Date" name="collected_date" type="date" value={form.collected_date} onChange={hc} required={false} />
                    </div>
                    <Field label="Address" name="address" value={form.address} onChange={hc} rows={3} placeholder="Full address..." />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Student Status</label>
                            <select name="status" value={form.status} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option>Current</option>
                                <option>Cancelled</option>
                                <option>Backlog</option>
                                <option>Completed</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Payment Type</label>
                            <select name="payment_type" value={form.payment_type} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="monthly">Monthly</option>
                                <option value="single">Single Payment</option>
                            </select>
                        </div>
                        <Field label="Total Fees (₹)" name="total_fees" type="number" value={form.total_fees} onChange={hc} required={false} placeholder="0" />
                        <Field label="Paid Fees (₹)" name="paid_fees" type="number" value={form.paid_fees} onChange={hc} required={false} placeholder="0" />
                    </div>
                    <div className="space-y-3">
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Proof</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                { key: 'photo', label: 'Photo' },
                                { key: 'aadhar', label: 'Aadhaar' },
                                { key: 'student_proof', label: 'Student Proof' },
                            ].map(item => (
                                <label key={item.key} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        name={item.key}
                                        checked={form.proof[item.key]}
                                        onChange={hc}
                                        className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                                    />
                                    {item.label}
                                </label>
                            ))}
                        </div>
                    </div>
                </form>
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 px-4 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition min-h-[44px]">Cancel</button>
                    <button type="submit" form="add-student-form" disabled={loading}
                        className="px-6 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-semibold text-sm shadow-md transition disabled:opacity-60 flex items-center justify-center gap-2 min-h-[44px]">
                        {loading ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Saving...
                            </>
                        ) : 'Save Admission'}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ─────────────────── Edit Student Modal ─────────────────── */
const EditStudentModal = ({ open, student, onClose, onSuccess }) => {
    const empty = {
        name: '',
        date_of_birth: '',
        mobile_no: '',
        email: '',
        institute_name: '',
        work_experience: '',
        qualification: '',
        year_of_completion: '',
        address: '',
        joining_date: '',
        batch: '',
        mode: '',
        course_name: '',
        time: '',
        english: '',
        certificate_no: '',
        issue_date: '',
        collected_date: '',
        status: 'Current',
        payment_type: 'monthly',
        total_fees: '',
        paid_fees: '',
        proof: {},
    };
    const [form, setForm] = useState(empty);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open && student) {
            setForm({
                name: student.name || '',
                date_of_birth: student.date_of_birth || '',
                mobile_no: student.mobile_no || '',
                email: student.email || '',
                institute_name: student.institute_name || '',
                work_experience: student.work_experience || '',
                qualification: student.qualification || '',
                year_of_completion: student.year_of_completion ?? '',
                address: student.address || '',
                joining_date: student.joining_date || '',
                batch: student.batch || '',
                mode: student.mode || '',
                course_name: student.course_name || '',
                time: student.time || '',
                english: student.english || '',
                certificate_no: student.certificate_no || '',
                issue_date: student.issue_date || '',
                collected_date: student.collected_date || '',
                status: student.status || 'Current',
                payment_type: student.payment_type || 'monthly',
                total_fees: student.total_fees ?? '',
                paid_fees: student.paid_fees ?? '',
                proof: student.proof ? { ...student.proof } : {},
            });
            setError('');
        } else if (!open) {
            setForm(empty);
        }
    }, [open, student]);

    const hc = e => {
        const { name, type, value, checked } = e.target;
        if (type === 'checkbox') {
            setForm(prev => ({
                ...prev,
                proof: {
                    ...prev.proof,
                    [name]: checked,
                },
            }));
            return;
        }
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const payload = { ...form };

            // Optional string fields — send null instead of ""
            ['institute_name', 'work_experience', 'qualification', 'english', 'certificate_no'].forEach(k => {
                if (payload[k] === '') payload[k] = null;
            });

            // Time field — format HH:MM:SS or null
            if (!payload.time) {
                payload.time = null;
            } else if (payload.time.length === 5) {
                payload.time = payload.time + ':00';
            }

            // Date fields — send null instead of ""
            ['issue_date', 'collected_date', 'date_of_birth', 'joining_date'].forEach(k => {
                if (payload[k] === '') payload[k] = null;
            });

            payload.year_of_completion = form.year_of_completion ? Number(form.year_of_completion) : null;
            payload.total_fees = form.total_fees !== '' && form.total_fees != null ? Number(form.total_fees) : 0;
            payload.paid_fees = form.paid_fees !== '' && form.paid_fees != null ? Number(form.paid_fees) : 0;
            if (!payload.address) payload.address = '';

            await api.put(`/students/${student.id}`, payload);
            onSuccess();
        } catch (err) {
            const d = err.response?.data?.detail;
            if (Array.isArray(d)) {
                setError(d.map(x => `${x.loc?.slice(-1)[0]}: ${x.msg}`).join(' | '));
            } else {
                setError(typeof d === 'string' ? d : 'Failed to update student.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (!open || !student) return null;


    return (
        <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 shrink-0">
                            <Edit3 className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#0B192C]">Edit Admission</h2>
                            <p className="text-slate-500 text-xs mt-0.5">{student.name || 'Admission details'}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <form id="edit-student-form" onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Name" name="name" value={form.name || ''} onChange={hc} placeholder="Arjun Sharma" />
                        <Field label="Date of Birth" name="date_of_birth" type="date" value={form.date_of_birth || ''} onChange={hc} />
                        <Field label="Mobile Number" name="mobile_no" type="tel" value={form.mobile_no || ''} onChange={hc} placeholder="+91 98765 43210" />
                        <Field label="Email ID" name="email" type="email" value={form.email || ''} onChange={hc} placeholder="student@example.com" />
                        <Field label="College / School Name" name="institute_name" value={form.institute_name || ''} onChange={hc} placeholder="St. Xavier's College" />
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Work Experience</label>
                            <select name="work_experience" value={form.work_experience || ''} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select experience</option>
                                <option>Fresher</option>
                                <option>0-1 Year</option>
                                <option>1-2 Years</option>
                                <option>2-5 Years</option>
                                <option>5+ Years</option>
                            </select>
                        </div>
                        <SelectOrType name="qualification" value={form.qualification || ''} onChange={hc}
                            options={['SSLC', 'HSC', 'Diploma', 'UG', 'PG', 'PhD', 'B.E', 'B.Tech', 'M.E', 'M.Tech', 'BCA', 'MCA', 'BSc', 'MSc', 'BBA', 'MBA']}
                            placeholder="Educational Qualification" required={false} />
                        <Field label="Year of Completion" name="year_of_completion" type="number" value={form.year_of_completion || ''} onChange={hc} required={false} placeholder="2025" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Joining Date" name="joining_date" type="date" value={form.joining_date || ''} onChange={hc} />
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Batch</label>
                            <select name="batch" value={form.batch || ''} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select batch</option>
                                <option>Morning</option>
                                <option>Evening</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Mode</label>
                            <select name="mode" value={form.mode || ''} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select mode</option>
                                <option>Online</option>
                                <option>Offline</option>
                                <option>Hybrid</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Course Name</label>
                            <select name="course_name" value={form.course_name || ''} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select course</option>
                                <option>Python Full Stack</option>
                                <option>Java Full Stack</option>
                                <option>MERN Stack</option>
                                <option>Data Science</option>
                                <option>AI & ML</option>
                                <option>UI/UX</option>
                                <option>Embedded Systems</option>
                            </select>
                        </div>
                        <Field label="Time" name="time" type="time" value={form.time || ''} onChange={hc} required={false} />
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">English</label>
                            <select name="english" value={form.english || ''} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="">Select</option>
                                <option>Yes</option>
                                <option>No</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Certificate Number" name="certificate_no" value={form.certificate_no || ''} onChange={hc} required={false} placeholder="Optional" />
                        <Field label="Issue Date" name="issue_date" type="date" value={form.issue_date || ''} onChange={hc} required={false} />
                        <Field label="Collected Date" name="collected_date" type="date" value={form.collected_date || ''} onChange={hc} required={false} />
                    </div>
                    <Field label="Address" name="address" value={form.address || ''} onChange={hc} rows={3} placeholder="Full address..." required={false} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Student Status</label>
                            <select name="status" value={form.status || 'Current'} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option>Current</option>
                                <option>Cancelled</option>
                                <option>Backlog</option>
                                <option>Completed</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Payment Type</label>
                            <select name="payment_type" value={form.payment_type || 'monthly'} onChange={hc}
                                className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition">
                                <option value="monthly">Monthly</option>
                                <option value="single">Single Payment</option>
                            </select>
                        </div>
                        <Field label="Total Fees (₹)" name="total_fees" type="number" value={form.total_fees || ''} onChange={hc} required={false} placeholder="0" />
                        <Field label="Paid Fees (₹)" name="paid_fees" type="number" value={form.paid_fees || ''} onChange={hc} required={false} placeholder="0" />
                    </div>
                    <div className="space-y-3">
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Proof</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                { key: 'photo', label: 'Photo' },
                                { key: 'aadhar', label: 'Aadhaar' },
                                { key: 'student_proof', label: 'Student Proof' },
                            ].map(item => (
                                <label key={item.key} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        name={item.key}
                                        checked={!!form.proof[item.key]}
                                        onChange={hc}
                                        className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                                    />
                                    {item.label}
                                </label>
                            ))}
                        </div>
                    </div>
                </form>
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 px-4 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition min-h-[44px]">Cancel</button>
                    <button type="submit" form="edit-student-form" disabled={loading}
                        className="px-6 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white font-semibold text-sm shadow-md transition disabled:opacity-60 flex items-center justify-center gap-2 min-h-[44px]">
                        {loading ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Saving...
                            </>
                        ) : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ─────────────────── Bulk Upload Modal ─────────────────── */
const BulkUploadModal = ({ open, onClose, onSuccess }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);

    const handleSubmit = async e => {
        e.preventDefault();
        if (!file) return;
        setLoading(true); setError(''); setResult(null);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/students/bulk-upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResult(res.data);
            if (res.data.created > 0) onSuccess();
        } catch (err) {
            setError(err.response?.data?.detail || 'Upload failed');
        } finally { setLoading(false); }
    };

    if (!open) return null;

    return (
        <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                            <Upload className="w-4 h-4" />
                        </div>
                        <h2 className="text-lg font-bold text-[#0B192C]">Bulk Upload Students</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
                    {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}
                    {result && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
                            Created: {result.created} | Errors: {result.errors?.length || 0}
                            {result.errors?.length > 0 && (
                                <ul className="mt-2 list-disc list-inside text-red-600">
                                    {result.errors.map((e, i) => <li key={i}>{e}</li>)}
                                </ul>
                            )}
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Upload Excel File (.xlsx)</label>
                        <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])}
                            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 bg-slate-50" />
                        <p className="text-xs text-slate-400">
                            Columns: S.No, Name, Course, DOJ, Gmail, Batch, Timing, Mode, Major, Duration, Institution, Year of passing, DOB, Github, LinkedIn, Project Count, English Class Taken
                        </p>
                    </div>
                </form>
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 px-4 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition min-h-[44px]">Cancel</button>
                    <button onClick={handleSubmit} disabled={loading || !file}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition disabled:opacity-60 min-h-[44px] flex items-center justify-center gap-2">
                        <Upload className="w-4 h-4" />
                        {loading ? 'Uploading...' : 'Upload'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const isStudentUnassigned = (s) => {
    const b = (s?.batch || '').trim().toLowerCase();
    return !b || b === 'unassigned' || b === 'n/a' || b === '-' || b === 'none';
};

/* ─────────────────── Student List Page ─────────────────── */
const StudentList = () => {
    const { user } = useAuth();
    const isSuperAdmin = user?.role?.name === 'SuperAdmin' || user?.role?.name === 'Admin';
    const [students, setStudents] = useState([]);
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addOpen, setAddOpen] = useState(false);
    const [editStudent, setEditStudent] = useState(null);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('All');
    const [bulkUploadOpen, setBulkUploadOpen] = useState(false);

    // Data Filters (default batchFilter is 'unassigned')
    const [batchFilter, setBatchFilter] = useState('unassigned'); // 'unassigned' | 'assigned' | 'all'
    const [courseFilter, setCourseFilter] = useState('all');
    const [modeFilter, setModeFilter] = useState('all');

    // Checkbox selection & batch assign modal
    const [selectedIds, setSelectedIds] = useState([]);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [targetBatchId, setTargetBatchId] = useState('');
    const [assigning, setAssigning] = useState(false);
    const [assignMsg, setAssignMsg] = useState('');

    const tabs = ['All', 'Current', 'Cancelled', 'Backlog', 'Completed'];

    const STATUS_HIGHLIGHT_MAP = {
        Current: {
            wrapper: 'bg-emerald-50/90 border border-emerald-200 border-l-4 border-l-emerald-500',
            avatar: 'bg-emerald-600 text-white',
            name: 'text-emerald-950',
            dot: 'bg-emerald-500',
            label: 'text-emerald-700',
        },
        Completed: {
            wrapper: 'bg-blue-50/90 border border-blue-200 border-l-4 border-l-blue-500',
            avatar: 'bg-blue-600 text-white',
            name: 'text-blue-950',
            dot: 'bg-blue-500',
            label: 'text-blue-700',
        },
        Backlog: {
            wrapper: 'bg-amber-50/90 border border-amber-200 border-l-4 border-l-amber-500',
            avatar: 'bg-amber-500 text-white',
            name: 'text-amber-950',
            dot: 'bg-amber-500',
            label: 'text-amber-700',
        },
        Cancelled: {
            wrapper: 'bg-rose-50/90 border border-rose-200 border-l-4 border-l-rose-500',
            avatar: 'bg-rose-600 text-white',
            name: 'text-rose-950',
            dot: 'bg-rose-500',
            label: 'text-rose-700',
        },
    };

    const fetchStudents = useCallback(async (query, status) => {
        setLoading(true);
        try {
            let res;
            if (status && status !== 'All') {
                res = await api.get(`/students/by-status/${status}`);
            } else {
                res = await api.get('/students/', { params: query ? { search: query } : {} });
            }
            setStudents(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        api.get('/batches/').then(res => setBatches(res.data || [])).catch(() => {});
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => fetchStudents(search, activeTab), 300);
        return () => clearTimeout(timer);
    }, [search, activeTab, fetchStudents]);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete student "${name}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/students/${id}`);
            fetchStudents(search, activeTab);
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to delete student');
        }
    };

    const courseOptions = useMemo(() => {
        const set = new Set(students.map(s => (s.course_name || '').trim()).filter(Boolean));
        return Array.from(set).sort();
    }, [students]);

    const modeOptions = useMemo(() => {
        const set = new Set(students.map(s => (s.mode || '').trim()).filter(Boolean));
        return Array.from(set).sort();
    }, [students]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return students.filter((s) => {
            const unassigned = isStudentUnassigned(s);
            if (batchFilter === 'unassigned' && !unassigned) return false;
            if (batchFilter === 'assigned' && unassigned) return false;
            if (courseFilter !== 'all' && (s.course_name || '').trim().toLowerCase() !== courseFilter.toLowerCase()) return false;
            if (modeFilter !== 'all' && (s.mode || '').trim().toLowerCase() !== modeFilter.toLowerCase()) return false;
            if (q) {
                const match =
                    (s.name || '').toLowerCase().includes(q) ||
                    (s.email || '').toLowerCase().includes(q) ||
                    (s.mobile_no || '').toLowerCase().includes(q) ||
                    (s.course_name || '').toLowerCase().includes(q) ||
                    (s.batch || '').toLowerCase().includes(q) ||
                    (s.mode || '').toLowerCase().includes(q);
                if (!match) return false;
            }
            return true;
        });
    }, [students, batchFilter, courseFilter, modeFilter, search]);

    const toggleSelect = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const allVisibleSelected = filtered.length > 0 && filtered.every(s => selectedIds.includes(s.id));

    const toggleSelectAll = () => {
        if (allVisibleSelected) {
            const visibleSet = new Set(filtered.map(s => s.id));
            setSelectedIds(prev => prev.filter(id => !visibleSet.has(id)));
        } else {
            const merged = new Set([...selectedIds, ...filtered.map(s => s.id)]);
            setSelectedIds(Array.from(merged));
        }
    };

    const handleOpenAssign = () => {
        if (selectedIds.length === 0) {
            alert('Please select at least one student using the checkboxes in the table.');
            return;
        }
        setTargetBatchId(batches[0]?.id || '');
        setAssignModalOpen(true);
    };

    const handleConfirmAssign = async (e) => {
        e.preventDefault();
        if (!targetBatchId || selectedIds.length === 0) return;
        setAssigning(true);
        try {
            const res = await api.post(`/batches/${targetBatchId}/assign`, {
                student_ids: selectedIds,
            });
            setAssignMsg(res.data?.message || 'Students assigned to batch successfully!');
            setAssignModalOpen(false);
            setSelectedIds([]);
            fetchStudents(search, activeTab);
            setTimeout(() => setAssignMsg(''), 4000);
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to assign batch');
        } finally {
            setAssigning(false);
        }
    };

    if (addOpen) {
        return <AddStudentModal open={addOpen} onClose={() => setAddOpen(false)} onSuccess={() => { setAddOpen(false); fetchStudents('', activeTab); }} />;
    }
    if (editStudent) {
        return <EditStudentModal open={!!editStudent} student={editStudent} onClose={() => setEditStudent(null)} onSuccess={() => { setEditStudent(null); fetchStudents('', activeTab); }} />;
    }
    if (bulkUploadOpen) {
        return <BulkUploadModal open={bulkUploadOpen} onClose={() => setBulkUploadOpen(false)} onSuccess={() => { setBulkUploadOpen(false); fetchStudents('', activeTab); }} />;
    }
    if (assignModalOpen) {
        return (
            <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full flex-1 flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                        <div>
                            <h2 className="text-lg font-bold text-[#0B192C]">Assign Students to Batch</h2>
                            <p className="text-slate-500 text-xs mt-0.5">{selectedIds.length} student(s) selected</p>
                        </div>
                        <button onClick={() => setAssignModalOpen(false)} className="px-3 py-1.5 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                            <X className="w-4 h-4" /> Back
                        </button>
                    </div>
                    <form id="assign-student-batch-form" onSubmit={handleConfirmAssign} className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1.5">Select Target Batch <span className="text-rose-500">*</span></label>
                            <select
                                required
                                value={targetBatchId}
                                onChange={(e) => setTargetBatchId(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-sm"
                            >
                                <option value="">-- Choose Batch --</option>
                                {batches.map(b => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} {b.course?.name ? `(${b.course.name})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2">
                            <p className="font-bold text-slate-700">Selected Students ({selectedIds.length}):</p>
                            <ul className="space-y-1.5 max-h-72 overflow-y-auto">
                                {students.filter(s => selectedIds.includes(s.id)).map(s => (
                                    <li key={s.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-100">
                                        <span className="font-semibold text-slate-800">{s.name}</span>
                                        <span className="text-slate-500">{s.course_name}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </form>
                    <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                        <button type="button" onClick={() => setAssignModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition">Cancel</button>
                        <button type="submit" form="assign-student-batch-form" disabled={assigning} className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition disabled:opacity-60">
                            {assigning ? 'Assigning...' : 'Confirm Assign'}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Student Management</h2>
                    <p className="text-slate-500 text-sm mt-0.5">
                        {students.length} student{students.length !== 1 ? 's' : ''} enrolled
                    </p>
                </div>
                {isSuperAdmin && (
                    <div className="flex gap-2.5">
                        <button onClick={() => setBulkUploadOpen(true)}
                            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-sm transition">
                            <Upload className="w-4 h-4 text-slate-600" />
                            Bulk Upload
                        </button>
                        <button onClick={() => setAddOpen(true)}
                            className="inline-flex items-center gap-2 bg-[#0B192C] hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md transition">
                            <Plus className="w-4 h-4" />
                            Enroll Student
                        </button>
                    </div>
                )}
            </div>

            {/* Status Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div className="flex gap-1 bg-slate-100 rounded-xl p-1 overflow-x-auto">
                    {tabs.map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap cursor-pointer ${activeTab === tab ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                            {tab}
                        </button>
                    ))}
                </div>
                {activeTab === 'All' && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold px-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Current
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            <span className="w-2 h-2 rounded-full bg-blue-500" /> Completed
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-2 h-2 rounded-full bg-amber-500" /> Backlog
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-2 h-2 rounded-full bg-rose-500" /> Cancelled
                        </span>
                    </div>
                )}
            </div>

            {assignMsg && (
                <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                    ✅ {assignMsg}
                </div>
            )}

            {/* Search & Filters + Assign Button */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <div className="relative flex-1 min-w-[220px]">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" placeholder="Search by name, mobile, email, course, batch..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 bg-slate-50 focus:bg-white" />
                    </div>
                    <select
                        value={batchFilter}
                        onChange={(e) => { setBatchFilter(e.target.value); setSelectedIds([]); }}
                        className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="unassigned">Unassigned (Default)</option>
                        <option value="assigned">Assigned to Batch</option>
                        <option value="all">All Students</option>
                    </select>
                    <select
                        value={courseFilter}
                        onChange={(e) => setCourseFilter(e.target.value)}
                        className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">All Courses</option>
                        {courseOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select
                        value={modeFilter}
                        onChange={(e) => setModeFilter(e.target.value)}
                        className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">All Modes</option>
                        {modeOptions.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    {selectedIds.length > 0 && (
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-200">
                            {selectedIds.length} selected
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={handleOpenAssign}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition cursor-pointer"
                    >
                        Assign {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse" style={{ minWidth: '1080px' }}>
                        <thead>
                            <tr className="bg-slate-50/90 border-b border-slate-200/80">
                                <th className="px-4 py-3.5 w-11 text-center">
                                    <input
                                        type="checkbox"
                                        checked={allVisibleSelected}
                                        onChange={toggleSelectAll}
                                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 cursor-pointer align-middle"
                                        title="Select all visible students"
                                    />
                                </th>
                                {['Name', 'Mobile Number', 'Course Name', 'Batch', 'Mode', 'Status', 'Fees', 'Joining Date', 'Actions'].map(h => (
                                    <th key={h} className={`text-[11px] font-bold text-slate-500 uppercase tracking-wider px-4 py-3.5 whitespace-nowrap ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={10} className="py-16 text-center text-slate-400">
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                        Loading students...
                                    </div>
                                </td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={10} className="py-16 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                                            <GraduationCap className="w-8 h-8" />
                                        </div>
                                        <p className="text-slate-600 font-semibold">{search ? 'No students match your filter' : 'No students found for this filter'}</p>
                                        {isSuperAdmin && !search && <p className="text-slate-400 text-sm">Try switching the batch filter or click "Enroll Student".</p>}
                                    </div>
                                </td></tr>
                            ) : filtered.map((s, idx) => {
                                const displayName = s.name || `${s.user?.first_name || ''} ${s.user?.last_name || ''}`.trim() || '—';
                                const isChecked = selectedIds.includes(s.id);
                                const unassigned = isStudentUnassigned(s);
                                const statusKey = s.status || 'Current';
                                const highlight = STATUS_HIGHLIGHT_MAP[statusKey] || STATUS_HIGHLIGHT_MAP.Current;

                                return (
                                    <tr key={s.id} className={`hover:bg-indigo-50/40 transition-colors ${isChecked ? 'bg-indigo-50/50' : idx % 2 !== 0 ? 'bg-slate-50/40' : 'bg-white'}`}>
                                        <td className="px-4 py-3.5 text-center">
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => toggleSelect(s.id)}
                                                className="w-4 h-4 rounded border-slate-300 text-indigo-600 cursor-pointer align-middle"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className={`flex items-center gap-3 min-w-[215px] px-3 py-2 rounded-xl transition ${highlight.wrapper}`}>
                                                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 shadow-2xs ${highlight.avatar}`}>
                                                    {(displayName[0] || '?').toUpperCase()}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`w-2 h-2 rounded-full shrink-0 ${highlight.dot}`} title={`Status: ${statusKey}`} />
                                                        <p className={`font-bold text-sm truncate max-w-[165px] ${highlight.name}`} title={`${displayName} (${statusKey})`}>
                                                            {displayName}
                                                        </p>
                                                    </div>
                                                    <p className="text-[11px] text-slate-500 truncate max-w-[180px]" title={s.email}>{s.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-sm text-slate-600 whitespace-nowrap font-mono text-xs">{s.mobile_no || '—'}</td>
                                        <td className="px-4 py-3.5 text-sm text-slate-700">
                                            <span className="block truncate max-w-[200px] font-medium" title={s.course_name}>{s.course_name || '—'}</span>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            {unassigned ? (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">
                                                    Unassigned
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                    {s.batch}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 text-xs font-medium text-slate-600 whitespace-nowrap">{s.mode || '—'}</td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${s.status === 'Current' ? 'bg-emerald-100 text-emerald-700' : s.status === 'Cancelled' ? 'bg-red-100 text-red-600' : s.status === 'Backlog' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {s.status || 'Current'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                                            <div className="font-semibold text-slate-700">₹{(s.total_fees || 0).toLocaleString()}</div>
                                            {(s.pending_fees || 0) > 0 && <div className="text-rose-600 font-medium">Due: ₹{s.pending_fees.toLocaleString()}</div>}
                                        </td>
                                        <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">{s.joining_date || '—'}</td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => setEditStudent(s)} title="Edit"
                                                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                {isSuperAdmin && (
                                                    <button onClick={() => handleDelete(s.id, displayName)} title="Delete"
                                                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {!loading && (
                    <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50">
                        <p className="text-xs text-slate-400">Showing {filtered.length} of {students.length} students</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentList;

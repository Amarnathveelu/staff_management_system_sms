import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';

const INTERN_MODES = [
    { value: 'Training mode', label: '1. Training mode' },
    { value: 'Guided mode', label: '2. Guided mode' },
    { value: 'Work mode', label: '3. Work mode' },
];

const InternshipManagement = () => {
    const [activeTab, setActiveTab] = useState('interns'); // 'interns', 'programs', 'tasks', 'reports'
    const [interns, setInterns] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [dailyReports, setDailyReports] = useState([]);
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters (default batchFilter is 'unassigned')
    const [searchQuery, setSearchQuery] = useState('');
    const [batchFilter, setBatchFilter] = useState('unassigned'); // 'unassigned' | 'assigned' | 'all'
    const [modeFilter, setModeFilter] = useState('all');
    const [programFilter, setProgramFilter] = useState('all');

    // Checkbox selection for batch assignment
    const [selectedInternIds, setSelectedInternIds] = useState([]);
    const [assignBatchModal, setAssignBatchModal] = useState(false);
    const [targetBatchId, setTargetBatchId] = useState('');
    const [assigningBatch, setAssigningBatch] = useState(false);

    // Modals
    const [newProgramModal, setNewProgramModal] = useState(false);
    const [newInternModal, setNewInternModal] = useState(false);
    const [assignTaskModal, setAssignTaskModal] = useState(false);
    const [selectedInternForTask, setSelectedInternForTask] = useState('');

    // Forms
    const [programForm, setProgramForm] = useState({
        title: '',
        department: 'Software Engineering',
        duration: '3 Months',
        start_date: '',
        end_date: '',
        internship_type: 'Full-time',
        description: '',
    });

    const [internForm, setInternForm] = useState({
        name: '',
        email: '',
        mobile_no: '',
        program_id: '',
        department: 'Software Engineering',
        mode: 'Training mode',
        start_date: '',
        end_date: '',
    });

    const [taskForm, setTaskForm] = useState({
        intern_id: '',
        title: '',
        description: '',
        priority: 'MEDIUM',
        due_date: '',
    });

    const [msg, setMsg] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [intRes, progRes, taskRes, repRes, batchRes] = await Promise.all([
                api.get('/internships/interns'),
                api.get('/internships/programs'),
                api.get('/internships/tasks'),
                api.get('/internships/reports/daily'),
                api.get('/batches/').catch(() => ({ data: [] })),
            ]);
            setInterns(intRes.data);
            setPrograms(progRes.data);
            setTasks(taskRes.data);
            setDailyReports(repRes.data);
            setBatches(batchRes.data || []);
        } catch {
            // silent
        } finally {
            setLoading(false);
        }
    };

    const filteredInterns = useMemo(() => {
        return interns.filter((i) => {
            const isAssigned = Boolean(i.batch_id || i.batch_name);
            if (batchFilter === 'unassigned' && isAssigned) return false;
            if (batchFilter === 'assigned' && !isAssigned) return false;
            if (modeFilter !== 'all' && (i.mode || 'Training mode').trim().toLowerCase() !== modeFilter.toLowerCase()) return false;
            if (programFilter !== 'all' && String(i.program_id || '') !== String(programFilter)) return false;
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const match =
                    (i.name || '').toLowerCase().includes(q) ||
                    (i.email || '').toLowerCase().includes(q) ||
                    (i.intern_id || '').toLowerCase().includes(q) ||
                    (i.department || '').toLowerCase().includes(q) ||
                    (i.program_title || '').toLowerCase().includes(q) ||
                    (i.batch_name || '').toLowerCase().includes(q) ||
                    (i.mentor_name || '').toLowerCase().includes(q) ||
                    (i.mode || '').toLowerCase().includes(q);
                if (!match) return false;
            }
            return true;
        });
    }, [interns, batchFilter, modeFilter, programFilter, searchQuery]);

    const toggleInternSelect = (id) => {
        setSelectedInternIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const allVisibleSelected =
        filteredInterns.length > 0 &&
        filteredInterns.every((i) => selectedInternIds.includes(i.id));

    const toggleSelectAllInterns = () => {
        if (allVisibleSelected) {
            const visibleIds = new Set(filteredInterns.map((i) => i.id));
            setSelectedInternIds((prev) => prev.filter((id) => !visibleIds.has(id)));
        } else {
            const merged = new Set([...selectedInternIds, ...filteredInterns.map((i) => i.id)]);
            setSelectedInternIds(Array.from(merged));
        }
    };

    const handleOpenAssignModal = () => {
        if (selectedInternIds.length === 0) {
            alert('Please select at least one intern using the checkboxes in the table.');
            return;
        }
        setTargetBatchId(batches[0]?.id || '');
        setAssignBatchModal(true);
    };

    const handleAssignBatch = async (e) => {
        e.preventDefault();
        if (!targetBatchId || selectedInternIds.length === 0) return;
        setAssigningBatch(true);
        try {
            const res = await api.post(`/batches/${targetBatchId}/assign`, {
                intern_ids: selectedInternIds,
            });
            setMsg(res.data?.message || 'Interns assigned to batch successfully!');
            setAssignBatchModal(false);
            setSelectedInternIds([]);
            fetchData();
            setTimeout(() => setMsg(''), 4000);
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to assign batch');
        } finally {
            setAssigningBatch(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateProgram = async (e) => {
        e.preventDefault();
        try {
            await api.post('/internships/programs', programForm);
            setMsg('Internship program created successfully!');
            setNewProgramModal(false);
            setProgramForm({ title: '', department: 'Software Engineering', duration: '3 Months', start_date: '', end_date: '', internship_type: 'Full-time', description: '' });
            fetchData();
            setTimeout(() => setMsg(''), 4000);
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to create program');
        }
    };

    const handleRegisterIntern = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/internships/interns', internForm);
            setMsg(`Intern registered successfully! Default password is ${res.data.default_password}`);
            setNewInternModal(false);
            setInternForm({ name: '', email: '', mobile_no: '', program_id: '', department: 'Software Engineering', mode: 'Training mode', start_date: '', end_date: '' });
            fetchData();
            setTimeout(() => setMsg(''), 6000);
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to register intern');
        }
    };

    const handleAssignTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/internships/tasks', taskForm);
            setMsg('Task assigned to intern successfully!');
            setAssignTaskModal(false);
            setTaskForm({ intern_id: '', title: '', description: '', priority: 'MEDIUM', due_date: '' });
            fetchData();
            setTimeout(() => setMsg(''), 4000);
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to assign task');
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Loading internship administration...</div>;

    if (newInternModal) {
        return (
            <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
                <div className="bg-white rounded-2xl w-full p-6 shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                        <h2 className="text-base font-bold text-slate-900">Register New Intern</h2>
                        <button onClick={() => setNewInternModal(false)} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs cursor-pointer">✕ Back</button>
                    </div>
                    <form onSubmit={handleRegisterIntern} className="space-y-4 text-xs flex-1 overflow-y-auto pr-1">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                            <input
                                type="text"
                                required
                                value={internForm.name}
                                onChange={e => setInternForm({ ...internForm, name: e.target.value })}
                                className="w-full border border-slate-200 rounded-xl p-2.5 focus:bg-white"
                                placeholder="e.g. Ananya Sharma"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                            <input
                                type="email"
                                required
                                value={internForm.email}
                                onChange={e => setInternForm({ ...internForm, email: e.target.value })}
                                className="w-full border border-slate-200 rounded-xl p-2.5 focus:bg-white"
                                placeholder="ananya@zhahitech.com"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1.5">Internship Mode <span className="text-rose-500">*</span></label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {INTERN_MODES.map((m) => {
                                    const active = internForm.mode === m.value;
                                    return (
                                        <button
                                            key={m.value}
                                            type="button"
                                            onClick={() => setInternForm({ ...internForm, mode: m.value })}
                                            className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer text-center ${
                                                active
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                                            }`}
                                        >
                                            {m.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                                <input
                                    type="text"
                                    value={internForm.department}
                                    onChange={e => setInternForm({ ...internForm, department: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Program</label>
                                <select
                                    value={internForm.program_id}
                                    onChange={e => setInternForm({ ...internForm, program_id: e.target.value ? parseInt(e.target.value) : '' })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-white"
                                >
                                    <option value="">Select Program</option>
                                    {programs.map(p => (
                                        <option key={p.id} value={p.id}>{p.title}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    value={internForm.start_date}
                                    onChange={e => setInternForm({ ...internForm, start_date: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">End Date</label>
                                <input
                                    type="date"
                                    required
                                    value={internForm.end_date}
                                    onChange={e => setInternForm({ ...internForm, end_date: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0">
                            <button type="button" onClick={() => setNewInternModal(false)} className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer">Cancel</button>
                            <button type="submit" className="px-4 py-2 rounded-xl text-white font-bold bg-[#0B192C] hover:bg-blue-900 cursor-pointer">Register Intern</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    if (newProgramModal) {
        return (
            <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
                <div className="bg-white rounded-2xl w-full p-6 shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                        <h2 className="text-base font-bold text-slate-900">Create Internship Program</h2>
                        <button onClick={() => setNewProgramModal(false)} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs cursor-pointer">✕ Back</button>
                    </div>
                    <form onSubmit={handleCreateProgram} className="space-y-4 text-xs flex-1 overflow-y-auto pr-1">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Program Title</label>
                            <input
                                type="text"
                                required
                                value={programForm.title}
                                onChange={e => setProgramForm({ ...programForm, title: e.target.value })}
                                className="w-full border border-slate-200 rounded-xl p-2.5 focus:bg-white"
                                placeholder="e.g. AI & Cloud Architecture Internship"
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                                <input
                                    type="text"
                                    required
                                    value={programForm.department}
                                    onChange={e => setProgramForm({ ...programForm, department: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Duration</label>
                                <input
                                    type="text"
                                    required
                                    value={programForm.duration}
                                    onChange={e => setProgramForm({ ...programForm, duration: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                    placeholder="3 Months"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    value={programForm.start_date}
                                    onChange={e => setProgramForm({ ...programForm, start_date: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">End Date</label>
                                <input
                                    type="date"
                                    required
                                    value={programForm.end_date}
                                    onChange={e => setProgramForm({ ...programForm, end_date: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0">
                            <button type="button" onClick={() => setNewProgramModal(false)} className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer">Cancel</button>
                            <button type="submit" className="px-4 py-2 rounded-xl text-white font-bold bg-[#0B192C] hover:bg-blue-900 cursor-pointer">Create Program</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    if (assignTaskModal) {
        return (
            <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
                <div className="bg-white rounded-2xl w-full p-6 shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                        <h2 className="text-base font-bold text-slate-900">Assign Sprint Task to Intern</h2>
                        <button onClick={() => setAssignTaskModal(false)} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs cursor-pointer">✕ Back</button>
                    </div>
                    <form onSubmit={handleAssignTask} className="space-y-4 text-xs flex-1 overflow-y-auto pr-1">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Select Intern</label>
                            <select
                                required
                                value={taskForm.intern_id}
                                onChange={e => setTaskForm({ ...taskForm, intern_id: e.target.value })}
                                className="w-full border border-slate-200 rounded-xl p-2.5 bg-white"
                            >
                                <option value="">Select Intern</option>
                                {interns.map(i => (
                                    <option key={i.id} value={i.id}>{i.name} ({i.intern_id})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Task Title</label>
                            <input
                                type="text"
                                required
                                value={taskForm.title}
                                onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                                className="w-full border border-slate-200 rounded-xl p-2.5 focus:bg-white"
                                placeholder="e.g. Implement PostgreSQL Indexing"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Task Description</label>
                            <textarea
                                rows="3"
                                value={taskForm.description}
                                onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                                className="w-full border border-slate-200 rounded-xl p-2.5 focus:bg-white"
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                                <select
                                    value={taskForm.priority}
                                    onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-white"
                                >
                                    <option value="LOW">LOW</option>
                                    <option value="MEDIUM">MEDIUM</option>
                                    <option value="HIGH">HIGH</option>
                                    <option value="URGENT">URGENT</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Due Date</label>
                                <input
                                    type="date"
                                    value={taskForm.due_date}
                                    onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })}
                                    className="w-full border border-slate-200 rounded-xl p-2.5"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0">
                            <button type="button" onClick={() => setAssignTaskModal(false)} className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer">Cancel</button>
                            <button type="submit" className="px-4 py-2 rounded-xl text-white font-bold bg-[#0B192C] hover:bg-blue-900 cursor-pointer">Assign Task</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    if (assignBatchModal) {
        return (
            <div className="w-full min-h-[calc(100vh-5rem)] flex flex-col">
                <div className="bg-white rounded-2xl w-full p-6 shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">Assign Interns to Batch</h2>
                            <p className="text-[11px] text-slate-500">{selectedInternIds.length} intern(s) selected</p>
                        </div>
                        <button onClick={() => setAssignBatchModal(false)} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs cursor-pointer">✕ Back</button>
                    </div>
                    <form onSubmit={handleAssignBatch} className="space-y-4 text-xs flex-1 overflow-y-auto pr-1">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1.5">Select Target Batch <span className="text-rose-500">*</span></label>
                            <select
                                required
                                value={targetBatchId}
                                onChange={(e) => setTargetBatchId(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl p-2.5 bg-white"
                            >
                                <option value="">-- Choose Batch --</option>
                                {batches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} {b.course?.name ? `(${b.course.name})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5">
                            <p className="font-bold text-slate-700">Selected Interns ({selectedInternIds.length}):</p>
                            <ul className="space-y-1 max-h-60 overflow-y-auto">
                                {interns.filter(i => selectedInternIds.includes(i.id)).map(i => (
                                    <li key={i.id} className="flex items-center justify-between text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-slate-100">
                                        <span className="font-semibold text-slate-800">{i.name} ({i.intern_id})</span>
                                        <span className="text-slate-500">{i.mode || 'Training mode'}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0">
                            <button type="button" onClick={() => setAssignBatchModal(false)} className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer">Cancel</button>
                            <button type="submit" disabled={assigningBatch} className="px-4 py-2 rounded-xl text-white font-bold bg-emerald-600 hover:bg-emerald-700 cursor-pointer disabled:opacity-60">
                                {assigningBatch ? 'Assigning...' : 'Confirm Assign'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Internship Management</h1>
                    <p className="text-xs text-slate-500">Manage internship programs, track active interns, assign mentor tasks, and review daily outputs</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setNewProgramModal(true)}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs shadow-xs transition"
                    >
                        + New Program
                    </button>
                    <button
                        onClick={() => setNewInternModal(true)}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition"
                    >
                        + Register Intern
                    </button>
                </div>
            </div>

            {msg && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold">
                    ✅ {msg}
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 gap-2">
                {[
                    { id: 'interns', label: `Active Interns (${interns.length})` },
                    { id: 'programs', label: `Programs (${programs.length})` },
                    { id: 'tasks', label: `Sprint Tasks (${tasks.length})` },
                    { id: 'reports', label: `Daily Standup Reports (${dailyReports.length})` },
                ].map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`px-4 py-2.5 text-xs font-bold border-b-2 transition -mb-px ${
                            activeTab === t.id
                                ? 'border-indigo-600 text-indigo-700'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Tab 1: Interns List */}
            {activeTab === 'interns' && (
                <div className="space-y-4">
                    {/* Filter & Batch Assign Bar */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5 flex-1">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search intern name, email, ID..."
                                className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 min-w-[200px] flex-1 sm:flex-none"
                            />
                            <select
                                value={batchFilter}
                                onChange={(e) => {
                                    setBatchFilter(e.target.value);
                                    setSelectedInternIds([]);
                                }}
                                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                            >
                                <option value="unassigned">Unassigned (Default)</option>
                                <option value="assigned">Assigned to Batch</option>
                                <option value="all">All Interns</option>
                            </select>
                            <select
                                value={modeFilter}
                                onChange={(e) => setModeFilter(e.target.value)}
                                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                            >
                                <option value="all">All Modes</option>
                                {INTERN_MODES.map((m) => (
                                    <option key={m.value} value={m.value}>{m.label}</option>
                                ))}
                            </select>
                            <select
                                value={programFilter}
                                onChange={(e) => setProgramFilter(e.target.value)}
                                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                            >
                                <option value="all">All Programs</option>
                                {programs.map((p) => (
                                    <option key={p.id} value={p.id}>{p.title}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            {selectedInternIds.length > 0 && (
                                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-200">
                                    {selectedInternIds.length} selected
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={handleOpenAssignModal}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                            >
                                Assign {selectedInternIds.length > 0 ? `(${selectedInternIds.length})` : ''}
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                                        <th className="p-3.5 pl-4 w-10">
                                            <input
                                                type="checkbox"
                                                checked={allVisibleSelected}
                                                onChange={toggleSelectAllInterns}
                                                className="w-4 h-4 rounded border-slate-300 text-indigo-600 cursor-pointer"
                                                title="Select all visible interns"
                                            />
                                        </th>
                                        <th className="p-3.5">Intern ID</th>
                                        <th className="p-3.5">Name</th>
                                        <th className="p-3.5">Mode</th>
                                        <th className="p-3.5">Batch</th>
                                        <th className="p-3.5">Program</th>
                                        <th className="p-3.5">Mentor</th>
                                        <th className="p-3.5">Task Velocity</th>
                                        <th className="p-3.5">Duration</th>
                                        <th className="p-3.5">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredInterns.length === 0 ? (
                                        <tr>
                                            <td colSpan="10" className="p-8 text-center text-slate-400">
                                                No interns match the current filter
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredInterns.map((i) => {
                                            const isChecked = selectedInternIds.includes(i.id);
                                            return (
                                                <tr key={i.id} className={`hover:bg-slate-50/70 transition ${isChecked ? 'bg-indigo-50/40' : ''}`}>
                                                    <td className="p-3.5 pl-4">
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={() => toggleInternSelect(i.id)}
                                                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="p-3.5 font-mono font-bold text-indigo-700">{i.intern_id}</td>
                                                    <td className="p-3.5">
                                                        <p className="font-bold text-slate-900">{i.name}</p>
                                                        <p className="text-[11px] text-slate-400">{i.email}</p>
                                                    </td>
                                                    <td className="p-3.5">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                            i.mode === 'Work mode'
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : i.mode === 'Guided mode'
                                                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                                                        }`}>
                                                            {i.mode || 'Training mode'}
                                                        </span>
                                                    </td>
                                                    <td className="p-3.5">
                                                        {i.batch_name ? (
                                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                                {i.batch_name}
                                                            </span>
                                                        ) : (
                                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
                                                                Unassigned
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="p-3.5 text-slate-700 font-medium">{i.program_title}</td>
                                                    <td className="p-3.5 text-slate-600">{i.mentor_name}</td>
                                                    <td className="p-3.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                                                <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${i.progress}%` }} />
                                                            </div>
                                                            <span className="text-[11px] font-bold text-slate-700">{i.progress}%</span>
                                                        </div>
                                                        <span className="text-[10px] text-slate-400">({i.completed_tasks}/{i.total_tasks} tasks)</span>
                                                    </td>
                                                    <td className="p-3.5 text-slate-600 text-[11px]">{i.start_date} to {i.end_date}</td>
                                                    <td className="p-3.5">
                                                        <button
                                                            onClick={() => {
                                                                setTaskForm({ ...taskForm, intern_id: i.id });
                                                                setAssignTaskModal(true);
                                                            }}
                                                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-[11px] transition"
                                                        >
                                                            + Task
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Tab 2: Programs */}
            {activeTab === 'programs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {programs.map((p) => (
                        <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                            <div>
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                                    {p.department}
                                </span>
                                <h3 className="text-base font-bold text-slate-900 mt-2">{p.title}</h3>
                                <p className="text-xs text-slate-500 mt-1">{p.description || 'Intensive professional training internship.'}</p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 flex justify-between">
                                <span>Duration: <strong>{p.duration}</strong></span>
                                <span>Enrolled: <strong>{p.intern_count} Interns</strong></span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Tab 3: Tasks */}
            {activeTab === 'tasks' && (
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                                    <th className="p-3.5 pl-5">Task Title</th>
                                    <th className="p-3.5">Assigned Intern</th>
                                    <th className="p-3.5">Priority</th>
                                    <th className="p-3.5">Due Date</th>
                                    <th className="p-3.5">Status</th>
                                    <th className="p-3.5">Deliverable</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {tasks.map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50/70 transition">
                                        <td className="p-3.5 pl-5 font-bold text-slate-900">{t.title}</td>
                                        <td className="p-3.5 text-slate-700">{t.intern_name}</td>
                                        <td className="p-3.5">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                t.priority === 'HIGH' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                                            }`}>
                                                {t.priority}
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-slate-600">{t.due_date || 'No deadline'}</td>
                                        <td className="p-3.5">
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="p-3.5">
                                            {t.submission_link ? (
                                                <a href={t.submission_link} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline font-semibold">
                                                    Review Work →
                                                </a>
                                            ) : (
                                                <span className="text-slate-400">Pending</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Tab 4: Daily Reports */}
            {activeTab === 'reports' && (
                <div className="space-y-3">
                    {dailyReports.map((r) => (
                        <div key={r.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                                <span className="text-sm font-bold text-slate-800">{r.intern_name} • {r.report_date}</span>
                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">{r.status}</span>
                            </div>
                            <p className="text-xs text-slate-700 font-medium mb-1"><strong>Tasks Completed:</strong> {r.tasks_completed}</p>
                            <p className="text-xs text-slate-600">{r.work_description}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default InternshipManagement;

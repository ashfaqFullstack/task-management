"use client";

interface CreateProjectFormProps {
    projectName: string;
    projectDescription: string;
    projectMembers: string;
    isWorking: boolean;
    onNameChange: (val: string) => void;
    onDescriptionChange: (val: string) => void;
    onMembersChange: (val: string) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function CreateProjectForm({
    projectName,
    projectDescription,
    projectMembers,
    isWorking,
    onNameChange,
    onDescriptionChange,
    onMembersChange,
    onSubmit,
}: CreateProjectFormProps) {
    return (
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm p-6 md:p-8">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">
                New Project
            </p>
            <h2 className="text-xl font-bold text-white mb-6">Create a project</h2>

            <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                    <div>
                        <label className="block text-xs font-medium tracking-wider uppercase text-slate-500 mb-2">
                            Project Name
                        </label>
                        <input
                            value={projectName}
                            onChange={(e) => onNameChange(e.target.value)}
                            required
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-600
                                       focus:outline-none focus:border-[#a855f7]/50 focus:bg-white/[0.07] transition-all duration-200 text-sm"
                            placeholder="My awesome project"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium tracking-wider uppercase text-slate-500 mb-2">
                            Member Emails
                        </label>
                        <input
                            value={projectMembers}
                            onChange={(e) => onMembersChange(e.target.value)}
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-600
                                       focus:outline-none focus:border-[#a855f7]/50 focus:bg-white/[0.07] transition-all duration-200 text-sm"
                            placeholder="alice@example.com, bob@example.com"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium tracking-wider uppercase text-slate-500 mb-2">
                        Description
                    </label>
                    <textarea
                        value={projectDescription}
                        onChange={(e) => onDescriptionChange(e.target.value)}
                        rows={3}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-slate-600
                                   focus:outline-none focus:border-[#a855f7]/50 focus:bg-white/[0.07] transition-all duration-200 text-sm resize-none"
                        placeholder="What is this project about?"
                    />
                </div>

                <div>
                    <button
                        type="submit"
                        disabled={isWorking}
                        className="px-6 py-3 rounded-xl font-semibold text-sm text-white
                                   bg-gradient-to-r from-[#a855f7] to-[#7c3aed]
                                   hover:from-[#b366ff] hover:to-[#8b4cf7]
                                   disabled:opacity-50 disabled:cursor-not-allowed
                                   transition-all duration-200 shadow-lg shadow-purple-900/30"
                    >
                        {isWorking ? "Creating..." : "Create Project"}
                    </button>
                </div>
            </form>
        </div>
    );
}
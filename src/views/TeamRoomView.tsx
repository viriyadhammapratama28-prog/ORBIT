"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Link2,
  Copy,
  X,
  Users,
  BarChart3,
  KanbanSquare,
  FileText,
  Crown,
  Send,
  ExternalLink,
  ClipboardList,
} from "lucide-react";
import {
  TeamProject,
  TeamMember,
  TaskCard,
  TaskStatus,
  TASK_COLUMNS,
  DOC_CATEGORIES,
  DocCategory,
  calcContributions,
  calcOverallProgress,
  generateId,
} from "@/models/TeamRoomModel";
import { TeamRoomController } from "@/controllers/teamRoomController";

// ======== Sub-Components ========

// --- Project Selector Pills ---
const ProjectSelector: React.FC<{
  projects: TeamProject[];
  activeId: string;
  onSelect: (id: string) => void;
  onShowCreateForm: () => void;
}> = ({ projects, activeId, onSelect, onShowCreateForm }) => (
  <div className="flex flex-wrap items-center gap-2">
    {projects.map((p) => (
      <button
        key={p.id}
        type="button"
        onClick={() => onSelect(p.id)}
        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
          p.id === activeId
            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
            : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-700"
        }`}
      >
        {p.courseName}
      </button>
    ))}
    <button
      type="button"
      onClick={onShowCreateForm}
      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-blue-600 border border-dashed border-blue-300 hover:bg-blue-50 transition-colors"
    >
      <Plus size={13} />
      <span>Ruang Tim Baru</span>
    </button>
  </div>
);

// --- Project Summary Card ---
const ProjectSummary: React.FC<{ project: TeamProject }> = ({ project }) => {
  const progress = calcOverallProgress(project.tasks);
  const contribs = calcContributions(project.members, project.tasks);
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h3 className="text-base font-semibold text-slate-900 truncate">
            {project.title}
          </h3>
          <p className="text-xs text-slate-500">
            {project.courseName} &middot; Tenggat: {project.deadline}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
            {progress}% selesai
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Member contribution cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {project.members.map((m) => {
          const c = contribs[m.id] || { done: 0, total: 0, pct: 0 };
          return (
            <div
              key={m.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${m.dotColor} shrink-0`} />
                <span className="text-xs font-medium text-slate-800 truncate">
                  {m.name.split(" ")[0]}
                </span>
                {m.role === "Ketua Tim" && (
                  <Crown size={11} className="text-amber-500 shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-slate-500 truncate">{m.focusArea || m.role}</p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">
                  {c.done}/{c.total} tugas
                </span>
                <span className="text-xs font-semibold text-blue-700">{c.pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Kanban Tab ---
const KanbanTab: React.FC<{
  project: TeamProject;
  onUpdate: (p: TeamProject) => void;
}> = ({ project, onUpdate }) => {
  const [filterPJ, setFilterPJ] = useState<string | null>(null);
  const [modalTask, setModalTask] = useState<TaskCard | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newPJ, setNewPJ] = useState(project.members[0]?.id || "");
  const [newWeight, setNewWeight] = useState(2);
  const [commentText, setCommentText] = useState("");

  const getMember = (id: string) => project.members.find((m) => m.id === id);
  const filteredTasks = filterPJ
    ? project.tasks.filter((t) => t.assigneeId === filterPJ)
    : project.tasks;

  const moveTask = async (taskId: string, dir: "left" | "right") => {
    const statusOrder: TaskStatus[] = ["todo", "in-progress", "done"];
    const task = project.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const idx = statusOrder.indexOf(task.status);
    const newIdx = dir === "right" ? idx + 1 : idx - 1;
    if (newIdx < 0 || newIdx >= statusOrder.length) return;
    const updated = await TeamRoomController.moveTask(
      { ...project, tasks: project.tasks.map((t) => ({ ...t })) },
      taskId,
      statusOrder[newIdx]
    );
    onUpdate(updated);
    if (modalTask?.id === taskId) {
      setModalTask({ ...task, status: statusOrder[newIdx] });
    }
  };

  const handleAddTask = async () => {
    if (!newTitle.trim()) return;
    const updated = await TeamRoomController.addTask(
      { ...project, tasks: [...project.tasks] },
      newTitle.trim(),
      newPJ,
      newWeight
    );
    onUpdate(updated);
    setNewTitle("");
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || !modalTask) return;
    const authorId = project.members[0]?.id || "";
    const updated = await TeamRoomController.addTaskComment(
      { ...project, tasks: project.tasks.map((t) => ({ ...t, comments: [...t.comments] })) },
      modalTask.id,
      authorId,
      commentText.trim()
    );
    onUpdate(updated);
    const refreshedTask = updated.tasks.find((t) => t.id === modalTask.id);
    if (refreshedTask) setModalTask({ ...refreshedTask });
    setCommentText("");
  };

  const handleChangeStatus = async (taskId: string, newStatus: TaskStatus) => {
    const updated = await TeamRoomController.moveTask(
      { ...project, tasks: project.tasks.map((t) => ({ ...t })) },
      taskId,
      newStatus
    );
    onUpdate(updated);
    if (modalTask?.id === taskId) {
      setModalTask({ ...modalTask, status: newStatus });
    }
  };

  const handleChangePJ = async (taskId: string, newAssignee: string) => {
    const updated = await TeamRoomController.updateTaskAssignee(
      { ...project, tasks: project.tasks.map((t) => ({ ...t })) },
      taskId,
      newAssignee
    );
    onUpdate(updated);
    if (modalTask?.id === taskId) {
      setModalTask({ ...modalTask, assigneeId: newAssignee });
    }
  };

  return (
    <div className="space-y-4">
      {/* PJ Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setFilterPJ(null)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
            !filterPJ
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
          }`}
        >
          Semua
        </button>
        {project.members.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setFilterPJ(m.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
              filterPJ === m.id
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${filterPJ === m.id ? "bg-white/80" : m.dotColor}`} />
            {m.name.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* 3 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TASK_COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          const accentMap: Record<string, string> = {
            slate: "border-slate-300 bg-slate-50/60",
            blue: "border-blue-200 bg-blue-50/40",
            emerald: "border-emerald-200 bg-emerald-50/40",
          };
          const headerMap: Record<string, string> = {
            slate: "text-slate-700",
            blue: "text-blue-700",
            emerald: "text-emerald-700",
          };
          return (
            <div
              key={col.id}
              className={`rounded-xl border p-3 space-y-2 min-h-[120px] ${accentMap[col.accent]}`}
            >
              <div className="flex items-center justify-between px-1 pb-1">
                <span className={`text-xs font-semibold ${headerMap[col.accent]}`}>
                  {col.label}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {colTasks.length}
                </span>
              </div>
              <div className="space-y-2">
                {colTasks.map((task) => {
                  const mem = getMember(task.assigneeId);
                  return (
                    <div
                      key={task.id}
                      className="bg-white rounded-lg border border-slate-200/80 p-3 shadow-2xs space-y-2 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-medium text-slate-800 leading-snug">
                          {task.title}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                          Bobot {task.weight}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          {mem && (
                            <>
                              <span className={`w-2 h-2 rounded-full ${mem.dotColor}`} />
                              <span className="text-[10px] text-slate-500">
                                {mem.name.split(" ")[0]}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setModalTask(task)}
                            className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <MessageSquare size={11} />
                            <span>{task.comments.length}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveTask(task.id, "left")}
                            disabled={col.id === "todo"}
                            className="p-0.5 text-slate-300 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronLeft size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveTask(task.id, "right")}
                            disabled={col.id === "done"}
                            className="p-0.5 text-slate-300 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick-add form */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white border border-slate-200 rounded-xl p-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Judul tugas baru..."
          className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100"
          onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
        />
        <select
          value={newPJ}
          onChange={(e) => setNewPJ(e.target.value)}
          className="text-xs px-2 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400"
        >
          {project.members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name.split(" ")[0]}
            </option>
          ))}
        </select>
        <select
          value={newWeight}
          onChange={(e) => setNewWeight(Number(e.target.value))}
          className="text-xs px-2 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400 w-24"
        >
          <option value={2}>Bobot 2</option>
          <option value={3}>Bobot 3</option>
          <option value={4}>Bobot 4</option>
        </select>
        <button
          type="button"
          onClick={handleAddTask}
          disabled={!newTitle.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-40 transition-colors shadow-sm"
        >
          <Plus size={14} />
          Tambah
        </button>
      </div>

      {/* Task Detail & Discussion Modal */}
      {modalTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h4 className="text-sm font-semibold text-slate-900">
                  {modalTask.title}
                </h4>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    Bobot {modalTask.weight}
                  </span>
                  {(() => {
                    const mem = getMember(modalTask.assigneeId);
                    return mem ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                        <span className={`w-2 h-2 rounded-full ${mem.dotColor}`} />
                        {mem.name}
                      </span>
                    ) : null;
                  })()}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalTask(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Change PJ & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                    Penanggung jawab
                  </label>
                  <select
                    value={modalTask.assigneeId}
                    onChange={(e) => handleChangePJ(modalTask.id, e.target.value)}
                    className="w-full mt-1 text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400"
                  >
                    {project.members.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                    Status
                  </label>
                  <select
                    value={modalTask.status}
                    onChange={(e) => handleChangeStatus(modalTask.id, e.target.value as TaskStatus)}
                    className="w-full mt-1 text-xs px-2 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400"
                  >
                    {TASK_COLUMNS.map((col) => (
                      <option key={col.id} value={col.id}>{col.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Comments */}
              <div className="space-y-2">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                  Diskusi tugas ({modalTask.comments.length})
                </span>
                {modalTask.comments.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {modalTask.comments.map((cmt) => {
                      const author = getMember(cmt.authorId);
                      return (
                        <div key={cmt.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                          <div className="flex items-center gap-1.5 mb-1">
                            {author && <span className={`w-2 h-2 rounded-full ${author.dotColor}`} />}
                            <span className="text-[10px] font-medium text-slate-700">
                              {author?.name || "Anggota"}
                            </span>
                            <span className="text-[9px] text-slate-400">{cmt.createdAt}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{cmt.text}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Belum ada komentar untuk tugas ini.</p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Tulis komentar..."
                    className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100"
                    onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                  />
                  <button
                    type="button"
                    onClick={handleAddComment}
                    disabled={!commentText.trim()}
                    className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
                  >
                    <Send size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Discussion Tab ---
const DiscussionTab: React.FC<{
  project: TeamProject;
  onUpdate: (p: TeamProject) => void;
}> = ({ project, onUpdate }) => {
  const [activeThread, setActiveThread] = useState<string | null>(
    project.discussions[0]?.id || null
  );
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [replyText, setReplyText] = useState("");

  const getMember = (id: string) => project.members.find((m) => m.id === id);
  const thread = project.discussions.find((d) => d.id === activeThread);

  const handleNewThread = async () => {
    if (!newThreadTitle.trim()) return;
    const authorId = project.members[0]?.id || "";
    const updated = await TeamRoomController.addThread(
      { ...project, discussions: [...project.discussions] },
      newThreadTitle.trim(),
      authorId
    );
    onUpdate(updated);
    setActiveThread(updated.discussions[0]?.id || null);
    setNewThreadTitle("");
  };

  const handleReply = async () => {
    if (!replyText.trim() || !activeThread) return;
    const authorId = project.members[0]?.id || "";
    const updated = await TeamRoomController.addReply(
      { ...project, discussions: project.discussions.map((d) => ({ ...d, replies: [...d.replies] })) },
      activeThread,
      authorId,
      replyText.trim()
    );
    onUpdate(updated);
    setReplyText("");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[320px]">
      {/* Thread list */}
      <div className="md:col-span-5 space-y-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newThreadTitle}
            onChange={(e) => setNewThreadTitle(e.target.value)}
            placeholder="Topik diskusi baru..."
            className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100"
            onKeyDown={(e) => e.key === "Enter" && handleNewThread()}
          />
          <button
            type="button"
            onClick={handleNewThread}
            disabled={!newThreadTitle.trim()}
            className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1">
          {project.discussions.map((d) => {
            const author = getMember(d.authorId);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveThread(d.id)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  activeThread === d.id
                    ? "bg-blue-50/70 border-blue-200 shadow-2xs"
                    : "bg-white border-slate-200/80 hover:bg-slate-50"
                }`}
              >
                <span className="text-xs font-medium text-slate-800 line-clamp-1">
                  {d.title}
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  {author && <span className={`w-1.5 h-1.5 rounded-full ${author.dotColor}`} />}
                  <span className="text-[10px] text-slate-500">
                    {author?.name.split(" ")[0]} &middot; {d.replies.length} balasan
                  </span>
                </div>
              </button>
            );
          })}
          {project.discussions.length === 0 && (
            <p className="text-xs text-slate-400 italic text-center py-6">
              Belum ada topik diskusi.
            </p>
          )}
        </div>
      </div>

      {/* Active thread conversation */}
      <div className="md:col-span-7 bg-white rounded-xl border border-slate-200 p-4 flex flex-col">
        {thread ? (
          <>
            <div className="pb-3 border-b border-slate-100 mb-3">
              <h4 className="text-sm font-semibold text-slate-900">{thread.title}</h4>
              <span className="text-[10px] text-slate-400">
                Dibuat oleh {getMember(thread.authorId)?.name || "Anggota"} &middot; {thread.createdAt}
              </span>
            </div>
            <div className="flex-1 space-y-2 max-h-[320px] overflow-y-auto pr-1 mb-3">
              {thread.replies.map((r) => {
                const author = getMember(r.authorId);
                return (
                  <div key={r.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-1.5 mb-1">
                      {author && <span className={`w-2 h-2 rounded-full ${author.dotColor}`} />}
                      <span className="text-[10px] font-medium text-slate-700">
                        {author?.name || "Anggota"}
                      </span>
                      <span className="text-[9px] text-slate-400">{r.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{r.text}</p>
                  </div>
                );
              })}
              {thread.replies.length === 0 && (
                <p className="text-xs text-slate-400 italic text-center py-4">
                  Belum ada balasan di topik ini.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 mt-auto">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Tulis balasan..."
                className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100"
                onKeyDown={(e) => e.key === "Enter" && handleReply()}
              />
              <button
                type="button"
                onClick={handleReply}
                disabled={!replyText.trim()}
                className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
              >
                <Send size={13} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-xs text-slate-400">Pilih topik diskusi di sebelah kiri.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Documents Tab ---
const DocsTab: React.FC<{
  project: TeamProject;
  onUpdate: (p: TeamProject) => void;
}> = ({ project, onUpdate }) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<DocCategory>("Dokumen Teks");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getMember = (id: string) => project.members.find((m) => m.id === id);

  const handleAdd = async () => {
    if (!title.trim() || !url.trim()) return;
    const addedBy = project.members[0]?.id || "";
    const updated = await TeamRoomController.addDocLink(
      { ...project, docs: [...project.docs] },
      title.trim(),
      url.trim(),
      category,
      addedBy
    );
    onUpdate(updated);
    setTitle("");
    setUrl("");
    setShowForm(false);
  };

  const handleCopy = (docId: string, docUrl: string) => {
    navigator.clipboard.writeText(docUrl).catch(() => {});
    setCopiedId(docId);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const categoryIcons: Record<DocCategory, React.ReactNode> = {
    "Dokumen Teks": <FileText size={14} className="text-blue-500" />,
    "Presentasi": <ClipboardList size={14} className="text-rose-500" />,
    "Data & Grafik": <BarChart3 size={14} className="text-emerald-500" />,
    "Referensi": <ExternalLink size={14} className="text-amber-500" />,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">
          {project.docs.length} dokumen/tautan
        </span>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors"
        >
          <Plus size={13} />
          Tambah
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul dokumen..."
            className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400"
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL tautan..."
            className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400"
          />
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DocCategory)}
              className="text-xs px-2 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400"
            >
              {DOC_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!title.trim() || !url.trim()}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-40 transition-colors"
            >
              Simpan
            </button>
          </div>
        </div>
      )}

      {/* Grouped by category */}
      {DOC_CATEGORIES.map((cat) => {
        const items = project.docs.filter((d) => d.category === cat);
        if (items.length === 0) return null;
        return (
          <div key={cat} className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              {categoryIcons[cat]}
              <span className="text-xs font-semibold text-slate-700">{cat}</span>
            </div>
            <div className="space-y-1.5">
              {items.map((doc) => {
                const addedMember = getMember(doc.addedBy);
                return (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 p-3 bg-white rounded-lg border border-slate-200/80 hover:shadow-sm transition-shadow"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-800 truncate block">
                        {doc.title}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate block">
                        {doc.url}
                      </span>
                      {addedMember && (
                        <span className="text-[10px] text-slate-400">
                          Ditambahkan oleh {addedMember.name.split(" ")[0]}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(doc.id, doc.url)}
                      className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                        copiedId === doc.id
                          ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                          : "border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200"
                      }`}
                      title="Salin tautan"
                    >
                      {copiedId === doc.id ? <Copy size={13} /> : <Link2 size={13} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {project.docs.length === 0 && !showForm && (
        <p className="text-xs text-slate-400 italic text-center py-6">
          Belum ada dokumen atau tautan yang ditambahkan.
        </p>
      )}
    </div>
  );
};

// --- Create Project Form ---
const CreateProjectForm: React.FC<{
  onCancel: () => void;
  onCreate: (input: {
    title: string;
    courseName: string;
    deadline: string;
    members: { name: string; role: "Ketua Tim" | "Anggota" }[];
  }) => void;
}> = ({ onCancel, onCreate }) => {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [deadline, setDeadline] = useState("");
  const [members, setMembers] = useState<{ name: string; role: "Ketua Tim" | "Anggota" }[]>([
    { name: "", role: "Ketua Tim" },
    { name: "", role: "Anggota" },
  ]);

  const addMember = () => setMembers([...members, { name: "", role: "Anggota" }]);
  const updateMember = (idx: number, field: "name" | "role", value: string) => {
    const copy = [...members];
    copy[idx] = { ...copy[idx], [field]: value };
    setMembers(copy);
  };
  const removeMember = (idx: number) => {
    if (members.length <= 2) return;
    setMembers(members.filter((_, i) => i !== idx));
  };

  const canSubmit = title.trim() && course.trim() && deadline.trim() && members.every((m) => m.name.trim());

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">Buat ruang tim baru</h3>
        <button type="button" onClick={onCancel} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
          <X size={16} />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Judul proyek</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Laporan Akhir Semester" className="w-full mt-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Mata kuliah/pelajaran</label>
          <input type="text" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="Contoh: Statistik Dasar" className="w-full mt-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400" />
        </div>
      </div>
      <div>
        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Tenggat waktu</label>
        <input type="text" value={deadline} onChange={(e) => setDeadline(e.target.value)} placeholder="Contoh: 20 Januari 2027" className="w-full mt-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400" />
      </div>
      <div className="space-y-2">
        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Anggota tim</label>
        {members.map((m, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={m.name}
              onChange={(e) => updateMember(i, "name", e.target.value)}
              placeholder={`Nama anggota ${i + 1}`}
              className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-400"
            />
            <select
              value={m.role}
              onChange={(e) => updateMember(i, "role", e.target.value)}
              className="text-xs px-2 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400"
            >
              <option value="Ketua Tim">Ketua Tim</option>
              <option value="Anggota">Anggota</option>
            </select>
            {members.length > 2 && (
              <button type="button" onClick={() => removeMember(i)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                <X size={13} />
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={addMember} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
          + Tambah anggota
        </button>
      </div>
      <button
        type="button"
        onClick={() => canSubmit && onCreate({ title: title.trim(), courseName: course.trim(), deadline: deadline.trim(), members: members.map((m) => ({ name: m.name.trim(), role: m.role })) })}
        disabled={!canSubmit}
        className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 transition-colors shadow-sm"
      >
        Buat Ruang Tim
      </button>
    </div>
  );
};

// ======== Main TeamRoomView ========

type TabKey = "kanban" | "discussion" | "docs";

export const TeamRoomView: React.FC = () => {
  const [projects, setProjects] = useState<TeamProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabKey>("kanban");
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      const loaded = await TeamRoomController.loadProjects();
      if (!cancelled) {
        setProjects(loaded);
        if (loaded.length > 0) setActiveProjectId(loaded[0].id);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectId);

  const handleProjectUpdate = useCallback(
    (updated: TeamProject) => {
      setProjects((prev) => {
        const next = prev.map((p) => (p.id === updated.id ? updated : p));
        return next;
      });
    },
    []
  );

  const handleCreateProject = async (input: {
    title: string;
    courseName: string;
    deadline: string;
    members: { name: string; role: "Ketua Tim" | "Anggota" }[];
  }) => {
    const updated = await TeamRoomController.createProject(input);
    setProjects(updated);
    setActiveProjectId(updated[updated.length - 1].id);
    setShowCreateForm(false);
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "kanban", label: "Papan tugas", icon: <KanbanSquare size={14} /> },
    { key: "discussion", label: "Diskusi tim", icon: <MessageSquare size={14} /> },
    { key: "docs", label: "Dokumen & tautan", icon: <FileText size={14} /> },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Project selector */}
      <ProjectSelector
        projects={projects}
        activeId={activeProjectId}
        onSelect={(id) => {
          setActiveProjectId(id);
          setShowCreateForm(false);
        }}
        onShowCreateForm={() => setShowCreateForm(true)}
      />

      {/* Create form */}
      {showCreateForm && (
        <CreateProjectForm
          onCancel={() => setShowCreateForm(false)}
          onCreate={handleCreateProject}
        />
      )}

      {/* Active project content */}
      {activeProject && !showCreateForm && (
        <>
          <ProjectSummary project={activeProject} />

          {/* Tab navigation */}
          <div className="flex items-center gap-1 border-b border-slate-200 -mx-1 px-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors -mb-px ${
                  activeTab === tab.key
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div>
            {activeTab === "kanban" && (
              <KanbanTab project={activeProject} onUpdate={handleProjectUpdate} />
            )}
            {activeTab === "discussion" && (
              <DiscussionTab project={activeProject} onUpdate={handleProjectUpdate} />
            )}
            {activeTab === "docs" && (
              <DocsTab project={activeProject} onUpdate={handleProjectUpdate} />
            )}
          </div>
        </>
      )}

      {projects.length === 0 && !showCreateForm && (
        <div className="text-center py-16 space-y-3">
          <Users size={32} className="mx-auto text-slate-300" />
          <p className="text-sm text-slate-500">
            Belum ada ruang tim. Buat yang pertama untuk mulai berkolaborasi.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm"
          >
            Buat Ruang Tim Baru
          </button>
        </div>
      )}
    </div>
  );
};

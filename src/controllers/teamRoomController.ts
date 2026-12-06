// ============================================================================
// teamRoomController.ts — CRUD operations for TeamRoom projects,
// tasks, discussions, and documents.
// ============================================================================

import {
  TeamProject,
  TeamMember,
  TaskCard,
  TaskStatus,
  TaskComment,
  DiscussionThread,
  DiscussionReply,
  DocLink,
  DocCategory,
  TeamRoomModel,
  generateId,
} from "@/models/TeamRoomModel";

export class TeamRoomController {
  // ---- Project CRUD ----

  static async loadProjects(): Promise<TeamProject[]> {
    return TeamRoomModel.getAllProjects();
  }

  static async createProject(input: {
    title: string;
    courseName: string;
    deadline: string;
    members: { name: string; role: "Ketua Tim" | "Anggota" }[];
  }): Promise<TeamProject[]> {
    const dotColors = [
      "bg-blue-500",
      "bg-rose-500",
      "bg-amber-500",
      "bg-violet-500",
      "bg-teal-500",
      "bg-orange-500",
      "bg-pink-500",
      "bg-cyan-500",
    ];
    const members: TeamMember[] = input.members.map((m, i) => ({
      id: generateId("mem"),
      name: m.name,
      role: m.role,
      dotColor: dotColors[i % dotColors.length],
      focusArea: "",
    }));

    const project: TeamProject = {
      id: generateId("proj"),
      title: input.title,
      courseName: input.courseName,
      deadline: input.deadline,
      members,
      tasks: [],
      discussions: [],
      docs: [],
    };
    return TeamRoomModel.saveProject(project);
  }

  // ---- Task CRUD ----

  static async addTask(
    project: TeamProject,
    title: string,
    assigneeId: string,
    weight: number
  ): Promise<TeamProject> {
    const task: TaskCard = {
      id: generateId("tk"),
      title,
      assigneeId,
      status: "todo",
      weight,
      comments: [],
    };
    project.tasks.push(task);
    await TeamRoomModel.saveProject(project);
    return project;
  }

  static async moveTask(
    project: TeamProject,
    taskId: string,
    newStatus: TaskStatus
  ): Promise<TeamProject> {
    const task = project.tasks.find((t) => t.id === taskId);
    if (task) {
      task.status = newStatus;
      await TeamRoomModel.saveProject(project);
    }
    return project;
  }

  static async updateTaskAssignee(
    project: TeamProject,
    taskId: string,
    newAssigneeId: string
  ): Promise<TeamProject> {
    const task = project.tasks.find((t) => t.id === taskId);
    if (task) {
      task.assigneeId = newAssigneeId;
      await TeamRoomModel.saveProject(project);
    }
    return project;
  }

  static async addTaskComment(
    project: TeamProject,
    taskId: string,
    authorId: string,
    text: string
  ): Promise<TeamProject> {
    const task = project.tasks.find((t) => t.id === taskId);
    if (task) {
      task.comments.push({
        id: generateId("cmt"),
        authorId,
        text,
        createdAt: new Date().toLocaleString("id-ID"),
      });
      await TeamRoomModel.saveProject(project);
    }
    return project;
  }

  // ---- Discussion CRUD ----

  static async addThread(
    project: TeamProject,
    title: string,
    authorId: string
  ): Promise<TeamProject> {
    const thread: DiscussionThread = {
      id: generateId("disc"),
      title,
      authorId,
      createdAt: new Date().toLocaleString("id-ID"),
      replies: [],
    };
    project.discussions.unshift(thread);
    await TeamRoomModel.saveProject(project);
    return project;
  }

  static async addReply(
    project: TeamProject,
    threadId: string,
    authorId: string,
    text: string
  ): Promise<TeamProject> {
    const thread = project.discussions.find((d) => d.id === threadId);
    if (thread) {
      thread.replies.push({
        id: generateId("rpl"),
        authorId,
        text,
        createdAt: new Date().toLocaleString("id-ID"),
      });
      await TeamRoomModel.saveProject(project);
    }
    return project;
  }

  // ---- Docs CRUD ----

  static async addDocLink(
    project: TeamProject,
    title: string,
    url: string,
    category: DocCategory,
    addedBy: string
  ): Promise<TeamProject> {
    const doc: DocLink = {
      id: generateId("doc"),
      title,
      url,
      category,
      addedBy,
    };
    project.docs.push(doc);
    await TeamRoomModel.saveProject(project);
    return project;
  }
}

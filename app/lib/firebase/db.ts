import app from "@/app/lib/firebase/firebase";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    getFirestore,
    query,
    serverTimestamp,
    Timestamp,
    updateDoc,
    where,
    orderBy,
} from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";

const db = getFirestore(app);
const storage = getStorage(app);

export type Project = {
    id: string;
    name: string;
    description: string;
    createdByUid: string;
    createdByEmail: string;
    members: string[];
    createdAt: Timestamp | null;
};

export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
    id: string;
    projectId: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: Timestamp | null;
    assignedToEmail: string;
    attachmentUrl?: string;
    attachmentName?: string;
    createdAt: Timestamp | null;
    updatedAt: Timestamp | null;
};

export async function createProject({
    name,
    description,
    createdByUid,
    createdByEmail,
    members,
}: {
    name: string;
    description: string;
    createdByUid: string;
    createdByEmail: string;
    members: string[];
}) {
    const projectRef = await addDoc(collection(db, "projects"), {
        name,
        description,
        createdByUid,
        createdByEmail,
        members,
        createdAt: serverTimestamp(),
    });

    return {
        id: projectRef.id,
        name,
        description,
        createdByUid,
        createdByEmail,
        members,
        createdAt: null,
    } as Project;
}

export async function fetchProjectsForUser(userId: string) {
    const q = query(collection(db, "projects"), where("createdByUid", "==", userId));
    const snapshot = await getDocs(q);
    const projects = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
    })) as Project[];

    return projects.sort((a, b) => {
        const aTime = a.createdAt ? a.createdAt.toMillis() : 0;
        const bTime = b.createdAt ? b.createdAt.toMillis() : 0;
        return bTime - aTime;
    });
}

export async function fetchProjectsByMembership(userEmail: string) {
    const snapshot = await getDocs(collection(db, "projects"));
    const projects = snapshot.docs
        .map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
        }))
        .filter((project) => (project as Project).members?.includes(userEmail))
        .sort((a, b) => {
            const aTime = (a as Project).createdAt ? (a as Project).createdAt!.toMillis() : 0;
            const bTime = (b as Project).createdAt ? (b as Project).createdAt!.toMillis() : 0;
            return bTime - aTime;
        }) as Project[];

    return projects;
}

export async function deleteProject(projectId: string) {
    const tasksQuery = query(
        collection(db, "tasks"),
        where("projectId", "==", projectId)
    );
    const taskSnapshot = await getDocs(tasksQuery);
    const deleteTasks = taskSnapshot.docs.map((taskDoc) => deleteDoc(taskDoc.ref));
    await Promise.all(deleteTasks);
    await deleteDoc(doc(db, "projects", projectId));
}

export async function createTask({
    projectId,
    title,
    description,
    status,
    priority,
    dueDate,
    assignedToEmail,
    file,
}: {
    projectId: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    assignedToEmail: string;
    file?: File | null;
}) {
    const taskRef = await addDoc(collection(db, "tasks"), {
        projectId,
        title,
        description,
        status,
        priority,
        dueDate: dueDate ? Timestamp.fromDate(new Date(dueDate)) : null,
        assignedToEmail,
        attachmentUrl: null,
        attachmentName: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    if (file) {
        const attachmentUrl = await uploadTaskAttachment(projectId, taskRef.id, file);
        await updateDoc(taskRef, {
            attachmentUrl,
            attachmentName: file.name,
            updatedAt: serverTimestamp(),
        });
    }

    return {
        id: taskRef.id,
        projectId,
        title,
        description,
        status,
        priority,
        dueDate: dueDate ? Timestamp.fromDate(new Date(dueDate)) : null,
        assignedToEmail,
        attachmentUrl: file ? await getDownloadURL(ref(storage, `projects/${projectId}/tasks/${taskRef.id}/${file.name}`)) : undefined,
        attachmentName: file?.name,
        createdAt: null,
        updatedAt: null,
    } as Task;
}

export async function fetchTasksForProject(projectId: string) {
    const q = query(collection(db, "tasks"), where("projectId", "==", projectId));
    const snapshot = await getDocs(q);
    const tasks = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
    })) as Task[];

    return tasks.sort((a, b) => {
        const aTime = a.createdAt ? a.createdAt.toMillis() : 0;
        const bTime = b.createdAt ? b.createdAt.toMillis() : 0;
        return bTime - aTime;
    });
}

export async function fetchTasksAssignedToUser(userEmail: string) {
    const q = query(collection(db, "tasks"), where("assignedToEmail", "==", userEmail));
    const snapshot = await getDocs(q);
    const tasks = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
    })) as Task[];

    return tasks.sort((a, b) => {
        const aTime = a.createdAt ? a.createdAt.toMillis() : 0;
        const bTime = b.createdAt ? b.createdAt.toMillis() : 0;
        return bTime - aTime;
    });
}

export async function updateTask(
    taskId: string,
    projectId: string,
    updates: Partial<{
        title: string;
        description: string;
        status: TaskStatus;
        priority: TaskPriority;
        dueDate: string | null;
        assignedToEmail: string;
        file: File | null;
    }>
) {
    const taskDoc = doc(db, "tasks", taskId);
    const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
    };

    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.priority !== undefined) payload.priority = updates.priority;
    if (updates.dueDate !== undefined) {
        payload.dueDate = updates.dueDate ? Timestamp.fromDate(new Date(updates.dueDate)) : null;
    }
    if (updates.assignedToEmail !== undefined) {
        payload.assignedToEmail = updates.assignedToEmail;
    }

    if (updates.file) {
        const attachmentUrl = await uploadTaskAttachment(projectId, taskId, updates.file);
        payload.attachmentUrl = attachmentUrl;
        payload.attachmentName = updates.file.name;
    }

    await updateDoc(taskDoc, payload);
}

export async function deleteTask(taskId: string) {
    await deleteDoc(doc(db, "tasks", taskId));
}

async function uploadTaskAttachment(projectId: string, taskId: string, file: File) {
    const storageRef = ref(storage, `projects/${projectId}/tasks/${taskId}/${file.name}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
}

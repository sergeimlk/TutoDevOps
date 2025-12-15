export interface Task {
    id: string;
    title: string;
    completed: boolean;
    createdAt: string;
}

export const TASK_STATUS = {
    PENDING: 'PENDING',
    DONE: 'DONE',
} as const;

export type TaskStatus = typeof TASK_STATUS[keyof typeof TASK_STATUS];

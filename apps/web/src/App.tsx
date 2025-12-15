import { useState } from 'react';
import { Task, TASK_STATUS } from '@task-sync/shared';

function App() {
    const [tasks] = useState<Task[]>([
        {
            id: '1',
            title: 'Monorepo Demo',
            completed: true,
            createdAt: new Date().toISOString()
        }
    ]);

    return (
        <div>
            <h1>TaskSync</h1>
            <ul>
                {tasks.map(task => (
                    <li key={task.id}>
                        {task.title} - {task.completed ? TASK_STATUS.DONE : TASK_STATUS.PENDING}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default App;

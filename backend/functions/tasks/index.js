import { getTasks } from './getTasks.js';
import { createTask } from './createTask.js';
import { updateTask } from './updateTask.js';
import { deleteTask } from './deleteTask.js';
import { errorResponse } from '../../shared/response.js';

export const handler = async (event) => {
    const { httpMethod, resource } = event;

    try {
        if (httpMethod === 'GET' && resource === '/tasks') {
            return await getTasks(event);
        }
        if (httpMethod === 'POST' && resource === '/tasks') {
            return await createTask(event);
        }
        if (httpMethod === 'PUT' && resource === '/tasks/{taskId}') {
            return await updateTask(event);
        }
        if (httpMethod === 'DELETE' && resource === '/tasks/{taskId}') {
            return await deleteTask(event);
        }

        return errorResponse(404, 'Route not found');
    } catch (err) {
        console.error('Unhandled error:', err);
        return errorResponse(500, 'Internal server error');
    }
};
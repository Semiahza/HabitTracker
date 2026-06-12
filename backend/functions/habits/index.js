import { getHabits } from './getHabits.js';
import { createHabit } from './createHabit.js';
import { deleteHabit } from './deleteHabit.js';
import { checkInHabit } from './checkInHabit.js';
import { getHabitHistory } from './getHabitHistory.js';
import { errorResponse } from '../../shared/response.js';

export const handler = async (event) => {
    const { httpMethod, resource } = event;

    try {
        if (httpMethod === 'GET' && resource === '/habits') {
            return await getHabits(event);
        }
        if (httpMethod === 'POST' && resource === '/habits') {
            return await createHabit(event);
        }
        if (httpMethod === 'DELETE' && resource === '/habits/{habitId}') {
            return await deleteHabit(event);
        }
        if (httpMethod === 'POST' && resource === '/habits/{habitId}/checkin') {
            return await checkInHabit(event);
        }
        if (httpMethod === 'GET' && resource === '/habits/{habitId}/history') {
            return await getHabitHistory(event);
        }

        return errorResponse(404, 'Route not found');
    } catch (err) {
        console.error('Unhandled error:', err);
        return errorResponse(500, 'Internal server error');
    }
};
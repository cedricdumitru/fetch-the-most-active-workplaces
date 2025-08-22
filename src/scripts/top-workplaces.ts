import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

interface Shift {
    id: string;
    workplaceId: string;
}

interface Workplace {
    id: string;
    name: string;
}

async function getTopWorkplaces() {
    try {
        // Fetch all shifts from the API
        const shiftsResponse = await axios.get(`${API_BASE_URL}/shifts`);
        const shifts = shiftsResponse.data?.data || shiftsResponse.data;

        if (!shifts || shifts.length === 0) {
            console.log('No shifts found.');
            return;
        }

        // Count shifts per workplace
        const workplaceShiftCount: Record<string, number> = {};
        for (const shift of shifts) {
            workplaceShiftCount[shift.workplaceId] = (workplaceShiftCount[shift.workplaceId] || 0) + 1;
        }

        // Sort workplaces by shift count (descending) and get top 3
        const sortedWorkplaces = Object.entries(workplaceShiftCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);

        if (sortedWorkplaces.length === 0) {
            console.log('No active workplaces found.');
            return;
        }

        // Fetch workplace details and format output
        const topWorkplaces: { name: string; shifts: number }[] = [];
        for (const [workplaceId, shiftCount] of sortedWorkplaces) {
            try {
                const workplaceResponse = await axios.get(`${API_BASE_URL}/workplaces/${workplaceId}`);
                const workplace = workplaceResponse.data?.data || workplaceResponse.data;

                if (workplace && workplace.name) {
                    topWorkplaces.push({
                        name: workplace.name,
                        shifts: shiftCount,
                    });
                }
            } catch (error) {
                console.error(`Failed to fetch workplace details for ID ${workplaceId}:`, error);
            }
        }

        // Output in the required format
        console.log(JSON.stringify(topWorkplaces, null, 2));

    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            console.error('Axios error:', error.response?.data || error.message);
        } else if (error instanceof Error) {
            console.error('Unexpected error:', error.message);
        } else {
            console.error('An unknown error occurred:', JSON.stringify(error, null, 2));
        }
    }
}

getTopWorkplaces();


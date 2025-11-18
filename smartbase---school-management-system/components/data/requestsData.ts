
// FIX: Replaced non-existent 'DeletionRequest' with 'AdminRequest' to match the exported type.
import { AdminRequest } from "../../types";

export const deletionRequestsData: AdminRequest[] = [
    {
        id: 'req-1697200000000',
        requesterId: 'RO001-SCH01',
        requesterName: 'Ms. Diaz',
        // FIX: Added 'type' property to conform to the AdminRequest type.
        type: 'deletion',
        targetId: 'S002-SCH01',
        targetType: 'user',
        targetDescription: 'Benjamin Carter (student)',
        status: 'pending',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    }
];
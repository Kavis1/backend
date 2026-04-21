import { z } from 'zod';

import { REST_API, NODE_PLUGINS_ROUTES } from '../../../api';
import { getEndpointDetails } from '../../../constants';

export namespace GetBlacklistReportsStatsCommand {
    export const url = REST_API.NODE_PLUGINS.BLACKLIST.GET_REPORTS_STATS;
    export const TSQ_url = url;

    export const endpointDetails = getEndpointDetails(
        NODE_PLUGINS_ROUTES.BLACKLIST.GET_REPORTS_STATS,
        'get',
        'Get Blacklist Reports Stats',
    );

    export const ResponseSchema = z.object({
        response: z.object({
            totalReports: z.number(),
            topUsers: z.array(
                z.object({
                    userId: z.string(),
                    username: z.string(),
                    count: z.number(),
                }),
            ),
            topNodes: z.array(
                z.object({
                    nodeId: z.string(),
                    nodeName: z.string(),
                    count: z.number(),
                }),
            ),
        }),
    });

    export type Response = z.infer<typeof ResponseSchema>;
}
import { z } from 'zod';

import { REST_API, NODE_PLUGINS_ROUTES } from '../../../api';
import { getEndpointDetails } from '../../../constants';

export namespace TruncateBlacklistReportsCommand {
    export const url = REST_API.NODE_PLUGINS.BLACKLIST.TRUNCATE_REPORTS;
    export const TSQ_url = url;

    export const endpointDetails = getEndpointDetails(
        NODE_PLUGINS_ROUTES.BLACKLIST.TRUNCATE_REPORTS,
        'delete',
        'Truncate Blacklist Reports',
    );

    export const ResponseSchema = z.object({
        response: z.object({
            total: z.number(),
            records: z.array(z.any()),
        }),
    });

    export type Response = z.infer<typeof ResponseSchema>;
}
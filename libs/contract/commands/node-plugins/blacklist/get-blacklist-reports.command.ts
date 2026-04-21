import { z } from 'zod';

import { BlacklistReportSchema, TanstackQueryRequestQuerySchema } from '../../../models';
import { REST_API, NODE_PLUGINS_ROUTES } from '../../../api';
import { getEndpointDetails } from '../../../constants';

export namespace GetBlacklistReportsCommand {
    export const url = REST_API.NODE_PLUGINS.BLACKLIST.GET_REPORTS;
    export const TSQ_url = url;

    export const endpointDetails = getEndpointDetails(
        NODE_PLUGINS_ROUTES.BLACKLIST.GET_REPORTS,
        'get',
        'Get Blacklist Reports',
    );

    export const RequestQuerySchema = TanstackQueryRequestQuerySchema;

    export type RequestQuery = z.infer<typeof RequestQuerySchema>;

    export const ResponseSchema = z.object({
        response: z.object({
            records: z.array(BlacklistReportSchema),
            total: z.number(),
        }),
    });

    export type Response = z.infer<typeof ResponseSchema>;
}
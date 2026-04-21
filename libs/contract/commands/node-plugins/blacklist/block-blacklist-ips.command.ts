import { z } from 'zod';

export const BlockBlacklistIpsCommand = {
    url: '/api/v1/plugins/blacklist/block-ips',
    method: 'POST',
    request: z.object({
        ips: z.array(z.string()),
    }),
    response: z.object({
        success: z.boolean(),
        message: z.string().optional(),
    }),
} as const;

export const UnblockBlacklistIpsCommand = {
    url: '/api/v1/plugins/blacklist/unblock-ips',
    method: 'POST',
    request: z.object({
        ips: z.array(z.string()),
    }),
    response: z.object({
        success: z.boolean(),
        message: z.string().optional(),
    }),
} as const;

export const BlockBlacklistDomainsCommand = {
    url: '/api/v1/plugins/blacklist/block-domains',
    method: 'POST',
    request: z.object({
        domains: z.array(z.string()),
    }),
    response: z.object({
        success: z.boolean(),
        message: z.string().optional(),
    }),
} as const;

export const UnblockBlacklistDomainsCommand = {
    url: '/api/v1/plugins/blacklist/unblock-domains',
    method: 'POST',
    request: z.object({
        domains: z.array(z.string()),
    }),
    response: z.object({
        success: z.boolean(),
        message: z.string().optional(),
    }),
} as const;
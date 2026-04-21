import { z } from 'zod';

const DOCS_LINK = `\n\n[📖 Documentation](https://docs.rw/docs/learn/node-plugins)`;

const IpCidrOrRangeOrExtSchema = z
    .union([
        z.string().cidr({ version: 'v4' }),
        z.string().cidr({ version: 'v6' }),
        z.string().ip(),
        z.string().regex(/^\d+\.\d+\.\d+\.\d+-\d+\.\d+\.\d+\.\d+$/), // IPv4 range
        z.string().startsWith('ext:'),
    ])
    .describe(
        JSON.stringify({
            markdownDescription: `IP address, CIDR range, or IP range (e.g., 192.168.1.1-192.168.1.10). \n\n You can use lists from **sharedLists** in the format: **ext:list_name**.${DOCS_LINK}`,
        }),
    );

const UrlWithWildcardSchema = z
    .string()
    .regex(/^(\*\.)?([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/)
    .describe(
        JSON.stringify({
            markdownDescription: `URL with optional wildcard (e.g., example.com, *.example.com).${DOCS_LINK}`,
        }),
    );

export const SharedListSchema = z.object({
    name: z.string().startsWith('ext:'),
    type: z.enum(['ipList']),
    items: z.array(
        z.union([
            z.string().cidr({ version: 'v4' }),
            z.string().cidr({ version: 'v6' }),
            z.string().ip(),
        ]),
    ),
});

export const TorrentBlockerPluginSchema = z.object({
    enabled: z.boolean().describe(
        JSON.stringify({
            markdownDescription: `Please review documentation for this plugin before enabling it.${DOCS_LINK}`,
        }),
    ),
    blockDuration: z
        .number()
        .int()
        .describe(
            JSON.stringify({
                markdownDescription: `Duration of the block in seconds. \n\n If the block duration is 0, the block will be permanent. \n\n For example, if the block duration is 3600, the block will be permanent for 1 hour.${DOCS_LINK}`,
            }),
        ),
    ignoreLists: z
        .object({
            ip: z
                .array(z.union([z.string().ip(), z.string().startsWith('ext:')]))
                .optional()
                .describe(
                    JSON.stringify({
                        markdownDescription: `List of IP addresses ranges to ignore from the block. \n\n You can use lists from **sharedLists** in the format: **ext:list_name**. \n\n You can also specify user IDs to ignore from the block. Please note that this field only supports IP addresses ranges, not CIDR ranges.${DOCS_LINK}`,
                    }),
                ),
            userId: z
                .array(z.number().int())
                .optional()
                .describe(
                    JSON.stringify({
                        markdownDescription: `List of user IDs to ignore from the block. \n\n You can also specify user IDs to ignore from the block.${DOCS_LINK}`,
                    }),
                ),
        })
        .describe(
            JSON.stringify({
                markdownDescription: `List of IP addresses to ignore from the block. \n\n You can use lists from **sharedLists** in the format: **ext:list_name**. \n\n You can also specify user IDs to ignore from the block.${DOCS_LINK}`,
            }),
        ),
    includeRuleTags: z.optional(z.array(z.string()).min(1)).describe(
        JSON.stringify({
            markdownDescription: `By default, Torrent Blocker creates a dedicated rule and injects it as **routing.rules[0]**. Specify an array of **ruleTag** values here if you want to block IPs matched by other routing rules as well.${DOCS_LINK}`,
        }),
    ),
});

export const ConnectionDropPluginSchema = z.object({
    enabled: z.boolean().describe(
        JSON.stringify({
            markdownDescription: `Controls whether IP addresses from the **whitelistIps** object will be used.${DOCS_LINK}`,
        }),
    ),
    whitelistIps: z.array(z.union([z.string().ip(), z.string().startsWith('ext:')])).describe(
        JSON.stringify({
            markdownDescription: `List of IP addresses, for which the connection drop will not be applied, which is enabled by default for all IP addresses. \n\n You can use lists from **sharedLists** in the format: **ext:list_name**. Please note that this field only supports IP addresses ranges, not CIDR ranges.${DOCS_LINK}`,
        }),
    ),
});

export const IngressFilterPluginSchema = z.object({
    enabled: z.boolean().describe(
        JSON.stringify({
            markdownDescription: `If this plugin is enabled, all IP addresses specified in the **blockedIps** object will be blocked via nftables. **Use with caution.**${DOCS_LINK}`,
        }),
    ),
    blockedIps: z.array(IpCidrOrExtSchema).describe(
        JSON.stringify({
            markdownDescription: `List of IP addresses and CIDR ranges to block via nftables. \n\n You can use lists from **sharedLists** in the format: **ext:list_name**.${DOCS_LINK}`,
        }),
    ),
});

export const BlacklistPluginSchema = z.object({
    enabled: z.boolean().describe(
        JSON.stringify({
            markdownDescription: `Enable the blacklist plugin to block access to specified URLs and IPs.${DOCS_LINK}`,
        }),
    ),
    action: z.enum(['disable', 'temporary']).describe(
        JSON.stringify({
            markdownDescription: `Action to take when a blocked site is accessed: 'disable' to set user to Disabled status until manual admin action, 'temporary' to block for a specified duration.${DOCS_LINK}`,
        }),
    ),
    blockDuration: z
        .number()
        .int()
        .min(0)
        .describe(
            JSON.stringify({
                markdownDescription: `Duration of the block in seconds when action is 'temporary'. Ignored if action is 'disable'.${DOCS_LINK}`,
            }),
        ),
    blockedUrls: z
        .array(UrlWithWildcardSchema)
        .describe(
            JSON.stringify({
                markdownDescription: `List of blocked URLs. Supports wildcards (e.g., *.example.com for all subdomains).${DOCS_LINK}`,
            }),
        ),
    blockedIps: z
        .array(IpCidrOrRangeOrExtSchema)
        .describe(
            JSON.stringify({
                markdownDescription: `List of blocked IP addresses, CIDR ranges, or IP ranges.${DOCS_LINK}`,
            }),
        ),
    ignoreLists: z
        .object({
            ip: z
                .array(z.union([z.string().ip(), z.string().startsWith('ext:')]))
                .optional()
                .describe(
                    JSON.stringify({
                        markdownDescription: `List of IP addresses to ignore from the block.${DOCS_LINK}`,
                    }),
                ),
            userId: z
                .array(z.number().int())
                .optional()
                .describe(
                    JSON.stringify({
                        markdownDescription: `List of user IDs to ignore from the block.${DOCS_LINK}`,
                    }),
                ),
        })
        .optional()
        .describe(
            JSON.stringify({
                markdownDescription: `Lists to ignore from blocking.${DOCS_LINK}`,
            }),
        ),
});

export const NodePluginSchema = z.object({
    sharedLists: z
        .array(SharedListSchema)
        .optional()
        .default([])
        .describe(
            JSON.stringify({
                markdownDescription: `Array of shared lists, which can be used in other plugins. Optional.${DOCS_LINK}`,
            }),
        ),
    torrentBlocker: TorrentBlockerPluginSchema.optional().describe(
        JSON.stringify({
            markdownDescription: `Torrent Blocker Plugin configuration. Optional.${DOCS_LINK}`,
        }),
    ),
    blacklist: BlacklistPluginSchema.optional().describe(
        JSON.stringify({
            markdownDescription: `Blacklist Plugin configuration. Optional.${DOCS_LINK}`,
        }),
    ),
    ingressFilter: IngressFilterPluginSchema.optional().describe(
        JSON.stringify({
            markdownDescription: `Ingress Filter Plugin configuration. Optional.${DOCS_LINK}`,
        }),
    ),
    egressFilter: EgressFilterPluginSchema.optional().describe(
        JSON.stringify({
            markdownDescription: `Egress Filter Plugin configuration. Optional.${DOCS_LINK}`,
        }),
    ),
    connectionDrop: ConnectionDropPluginSchema.optional().describe(
        JSON.stringify({
            markdownDescription: `Connection Drop Plugin configuration. Optional.${DOCS_LINK}`,
        }),
    ),
});

export type TNodePlugin = z.infer<typeof NodePluginSchema>;

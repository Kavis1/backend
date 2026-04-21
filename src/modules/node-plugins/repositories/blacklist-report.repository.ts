import { sql } from 'kysely';

import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { TransactionHost } from '@nestjs-cls/transactional';
import { Injectable } from '@nestjs/common';

import { TxKyselyService } from '@common/database';
import { paginateQuery } from '@common/helpers';
import { GetTorrentBlockerReportsCommand } from '@libs/contracts/commands/node-plugins/torrent-blocker';

import {
    IGetTopTorrentBlockerNode,
    IGetTopTorrentBlockerUser,
} from '../interfaces/tb-stats.interface';
import { BaseBlacklistReportEntity, ExtendedBlacklistReportEntity } from '../entities';
import { BlacklistReportConverter } from '../blacklist-report.converter';
import { ITorrentBlockerReportsStats } from '../models';

interface IBlacklistReportsStats extends ITorrentBlockerReportsStats {}

const FILTER_COLUMN_MAP = {

const FILTER_COLUMN_MAP = {
    id: sql.ref('blacklist_reports.id'),
    userId: sql.ref('blacklist_reports.user_id'),
    nodeId: sql.ref('blacklist_reports.node_id'),
    createdAt: sql.ref('blacklist_reports.created_at'),
    'user.username': sql.ref('users.username'),
    'user.uuid': sql.ref('users.uuid'),
    'node.uuid': sql.ref('nodes.uuid'),
    'node.name': sql.ref('nodes.name'),
    'report.actionReport.ip': sql`report->'actionReport'->>'ip'`,
    'report.xrayReport.inboundTag': sql`report->'xrayReport'->>'inboundTag'`,
    'report.xrayReport.outboundTag': sql`report->'xrayReport'->>'outboundTag'`,
    'report.xrayReport.protocol': sql`report->'xrayReport'->>'protocol'`,
    'report.actionReport.blockedUrl': sql`report->'actionReport'->>'blockedUrl'`,
    'report.actionReport.blockedIp': sql`report->'actionReport'->>'blockedIp'`,
} as const;

const SORT_COLUMN_MAP: Record<string, string> = {
    'user.username': 'users.username',
    'user.uuid': 'users.uuid',
    'node.uuid': 'nodes.uuid',
    'node.name': 'nodes.name',
    id: 'blacklist_reports.id',
    createdAt: 'blacklist_reports.created_at',
};

type AllowedFilterId = keyof typeof FILTER_COLUMN_MAP;

@Injectable()
export class BlacklistReportsRepository {
    constructor(
        private readonly prisma: TransactionHost<TransactionalAdapterPrisma>,
        private readonly converter: BlacklistReportConverter,
        private readonly qb: TxKyselyService,
    ) {}

    private get baseQb() {
        return this.qb.kysely
            .selectFrom('blacklistReports')
            .innerJoin('users', 'users.tId', 'blacklistReports.userId')
            .innerJoin('nodes', 'nodes.id', 'blacklistReports.nodeId')
            .select([
                'blacklistReports.id',
                'blacklistReports.userId',
                'blacklistReports.nodeId',
                'blacklistReports.report',
                'blacklistReports.createdAt',
                'users.uuid as userUuid',
                'users.username',
                'nodes.uuid as nodeUuid',
                'nodes.name as nodeName',
                'nodes.countryCode',
            ]);
    }

    public async create(
        entity: BaseBlacklistReportEntity,
    ): Promise<BaseBlacklistReportEntity> {
        const model = this.converter.fromEntityToPrismaModel(entity);
        const result = await (this.prisma.tx as any).blacklistReports.create({
            data: model,
        });

        return this.converter.fromPrismaModelToEntity(result);
    }

    public async getAllReports({
        start,
        size,
        filters,
        filterModes,
        sorting,
    }: GetTorrentBlockerReportsCommand.RequestQuery): Promise<
        [ExtendedBlacklistReportEntity[], number]
    > {
        let qb = this.baseQb;

        if (filters?.length) {
            qb = this.applyFilters(qb, filters, filterModes);
        }

        if (sorting?.length) {
            for (const sort of sorting) {
                const sortColumn = SORT_COLUMN_MAP[sort.id] ?? sort.id;
                qb = qb.orderBy(sql.ref(sortColumn), (ob) =>
                    (sort.desc ? ob.desc() : ob.asc()).nullsLast(),
                ) as typeof qb;
            }
        } else {
            qb = qb.orderBy(sql.ref('blacklistReports.id'), (ob) => ob.desc().nullsLast());
        }

        const { rows, count } = await paginateQuery(qb, { offset: start, limit: size });

        return [
            rows.map(
                (r) =>
                    new ExtendedBlacklistReportEntity(
                        {
                            id: r.id,
                            userId: r.userId,
                            nodeId: r.nodeId,
                            report: r.report,
                            createdAt: r.createdAt,
                        },
                        {
                            username: r.username,
                            uuid: r.userUuid,
                        },
                        {
                            name: r.nodeName,
                            uuid: r.nodeUuid,
                            countryCode: r.countryCode,
                        },
                    ),
            ),
            count,
        ];
    }

    private applyFilters(
        qb: typeof this.baseQb,
        filters: GetTorrentBlockerReportsCommand.RequestQuery['filters'],
        filterModes?: GetTorrentBlockerReportsCommand.RequestQuery['filterModes'],
    ) {
        for (const filter of filters ?? []) {
            if (!(filter.id in FILTER_COLUMN_MAP)) {
                continue;
            }

            const column = FILTER_COLUMN_MAP[filter.id as AllowedFilterId];
            const mode = filterModes?.[filter.id] ?? 'contains';

            if (filter.id === 'createdAt') {
                qb = qb.where(column, '=', new Date(filter.value as string));
                continue;
            }

            const BIGINT_FILTER_IDS: readonly string[] = ['id', 'userId', 'nodeId'] as const;

            if (BIGINT_FILTER_IDS.includes(filter.id)) {
                try {
                    BigInt(filter.value as string);
                    qb = qb.where(
                        sql`CAST(${FILTER_COLUMN_MAP[filter.id as AllowedFilterId]} AS TEXT)`,
                        'like',
                        `%${filter.value}%`,
                    );
                } catch {
                    qb = qb.where('blacklistReports.id', 'is', null);
                }
                continue;
            }

            if (filter.id === 'user.uuid' || filter.id === 'node.uuid') {
                const ref = FILTER_COLUMN_MAP[filter.id as AllowedFilterId];
                qb = qb.where(sql`${ref}::text`, 'ilike', `%${filter.value}%`);
                continue;
            }

            switch (mode) {
                case 'equals':
                    qb = qb.where(
                        FILTER_COLUMN_MAP[filter.id as AllowedFilterId],
                        '=',
                        filter.value,
                    );
                    break;
                default:
                    qb = qb.where(
                        FILTER_COLUMN_MAP[filter.id as AllowedFilterId],
                        'ilike',
                        `%${filter.value}%`,
                    );
            }
        }

        return qb;
    }

    public async truncateReports(): Promise<void> {
        await this.prisma.tx.$executeRaw`TRUNCATE blacklist_reports RESTART IDENTITY;`;
        return;
    }

    public async getStats(): Promise<any> {
        // TODO: Implement proper stats for blacklist
        return {
            totalReports: 0,
            topUsers: [],
            topNodes: [],
        };
    }

    public async getTopBlacklistUsers(): Promise<IGetTopTorrentBlockerUser[]> {
        // Implement
        return [];
    }

    public async getTopBlacklistNodes(): Promise<IGetTopTorrentBlockerNode[]> {
        // Implement
        return [];
    }
}
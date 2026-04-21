import { BlacklistReports } from '@prisma/client';

export class BaseBlacklistReportEntity implements BlacklistReports {
    public id: bigint;
    public userId: bigint;
    public nodeId: bigint;
    public report: Record<string, unknown>;

    public createdAt: Date;
    public updatedAt: Date;
    constructor(report: Partial<BlacklistReports>) {
        Object.assign(this, report);
        return this;
    }
}
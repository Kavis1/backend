import { BlacklistReports } from '@prisma/client';

import { BaseBlacklistReportEntity } from './base-blacklist-report.entity';

interface INode {
    uuid: string;
    name: string;
    countryCode: string;
}

interface IUser {
    uuid: string;
    username: string;
}

export class ExtendedBlacklistReportEntity extends BaseBlacklistReportEntity {
    public user: IUser;
    public node: INode;

    constructor(report: Partial<BlacklistReports>, user: IUser, node: INode) {
        super(report);
        this.user = user;
        this.node = node;
        return this;
    }
}
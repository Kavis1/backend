import { ExtendedBlacklistReportEntity } from '../entities';
import { IBlacklistReport } from '../interfaces';

export class BlacklistReportResponseModel {
    public id: number;
    public userId: number;
    public nodeId: number;
    public report: IBlacklistReport;
    public createdAt: Date;
    public user: {
        uuid: string;
        username: string;
    };
    public node: {
        uuid: string;
        name: string;
        countryCode: string;
    };

    constructor(entity: ExtendedBlacklistReportEntity) {
        this.id = Number(entity.id);
        this.userId = Number(entity.userId);
        this.nodeId = Number(entity.nodeId);
        this.report = entity.report as unknown as IBlacklistReport;
        this.createdAt = entity.createdAt;
        this.user = entity.user;
        this.node = entity.node;
    }
}
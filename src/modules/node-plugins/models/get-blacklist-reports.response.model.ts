import { BlacklistReportResponseModel } from './blacklist-report.response.model';

export class GetBlacklistReportsResponseModel {
    public readonly total: number;
    public readonly records: BlacklistReportResponseModel[];

    constructor(data: GetBlacklistReportsResponseModel) {
        this.total = data.total;
        this.records = data.records;
    }
}
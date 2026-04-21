import { BlacklistReports } from '@prisma/client';

import { Injectable } from '@nestjs/common';

import { UniversalConverter } from '@common/converter/universalConverter';

import { BaseBlacklistReportEntity } from './entities';

const modelToEntity = (model: BlacklistReports): BaseBlacklistReportEntity => {
    return new BaseBlacklistReportEntity(model);
};

const entityToModel = (entity: BaseBlacklistReportEntity): BlacklistReports => {
    return {
        id: entity.id,
        userId: entity.userId,
        nodeId: entity.nodeId,
        report: entity.report,
        createdAt: entity.createdAt,
    };
};

@Injectable()
export class BlacklistReportConverter extends UniversalConverter<
    BaseBlacklistReportEntity,
    BlacklistReports
> {
    constructor() {
        super(modelToEntity, entityToModel);
    }
}
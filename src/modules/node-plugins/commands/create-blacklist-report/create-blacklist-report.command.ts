import { Command } from '@nestjs/cqrs';

import { TResult } from '@common/types';

import { BaseBlacklistReportEntity } from '@modules/node-plugins/entities';

export class CreateBlacklistReportCommand extends Command<TResult<BaseBlacklistReportEntity>> {
    constructor(public readonly entity: BaseBlacklistReportEntity) {
        super();
    }
}
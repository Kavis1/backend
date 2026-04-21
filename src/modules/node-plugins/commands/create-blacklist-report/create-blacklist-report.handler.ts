import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';

import { fail, ok } from '@common/types';
import { ERRORS } from '@libs/contracts/constants';

import { BlacklistReportsRepository } from '@modules/node-plugins/repositories/blacklist-report.repository';

import { CreateBlacklistReportCommand } from './create-blacklist-report.command';

@CommandHandler(CreateBlacklistReportCommand)
export class CreateBlacklistReportHandler implements ICommandHandler<CreateBlacklistReportCommand> {
    public readonly logger = new Logger(CreateBlacklistReportHandler.name);

    constructor(
        private readonly blacklistReportsRepository: BlacklistReportsRepository,
    ) {}

    async execute(command: CreateBlacklistReportCommand) {
        try {
            const result = await this.blacklistReportsRepository.create(command.entity);

            return ok(result);
        } catch (error: unknown) {
            this.logger.error(`Error: ${JSON.stringify(error)}`);
            return fail(ERRORS.INTERNAL_SERVER_ERROR);
        }
    }
}
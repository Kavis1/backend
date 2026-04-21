import { CONTROLLERS_INFO, NODE_PLUGINS_CONTROLLER } from '@contract/api';
import { ROLE } from '@contract/constants';

import { Controller, HttpStatus, Query, UseFilters, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';

import { HttpExceptionFilter } from '@common/exception/http-exception.filter';
import { JwtDefaultGuard } from '@common/guards/jwt-guards/def-jwt-guard';
import { errorHandler } from '@common/helpers/error-handler.helper';
import { Endpoint } from '@common/decorators/base-endpoint';
import { Roles } from '@common/decorators/roles/roles';
import { RolesGuard } from '@common/guards/roles';
import { GetBlacklistReportsStatsCommand } from '@libs/contracts/commands/node-plugins/blacklist/get-blacklist-reports-stats.command';
import {
    GetBlacklistReportsCommand,
    TruncateBlacklistReportsCommand,
} from '@libs/contracts/commands';

import {
    GetBlacklistReportsResponseDto,
    GetBlacklistReportsRequestDto,
    GetBlacklistReportsStatsResponseDto,
    TruncateBlacklistReportsResponseDto,
} from './dtos/node-plugins.dtos';
import { GetBlacklistReportsResponseModel, BlacklistReportResponseModel } from './models';
import { NodePluginService } from './node-plugins.service';

@ApiBearerAuth('Authorization')
@ApiTags(CONTROLLERS_INFO.NODE_PLUGINS.tag)
@Roles(ROLE.ADMIN, ROLE.API)
@UseGuards(JwtDefaultGuard, RolesGuard)
@UseFilters(HttpExceptionFilter)
@Controller(NODE_PLUGINS_CONTROLLER)
export class BlacklistReportsController {
    constructor(private readonly nodePluginService: NodePluginService) {}

    @ApiOkResponse({
        type: GetBlacklistReportsResponseDto,
        description: 'Blacklist reports fetched successfully',
    })
    @ApiQuery({
        name: 'start',
        type: 'number',
        required: false,
        description: 'Offset for pagination',
    })
    @ApiQuery({
        name: 'size',
        type: 'number',
        required: false,
        description: 'Page size for pagination',
    })
    @Endpoint({
        command: GetBlacklistReportsCommand,
        httpCode: HttpStatus.OK,
    })
    async getBlacklistReports(
        @Query() query: GetBlacklistReportsRequestDto,
    ): Promise<GetBlacklistReportsResponseDto> {
        const { start, size, filters, filterModes, globalFilterMode, sorting } = query;
        const result = await this.nodePluginService.getBlacklistReports({
            start,
            size,
            filters,
            filterModes,
            globalFilterMode,
            sorting,
        });

        const data = errorHandler(result);
        return {
            response: new GetBlacklistReportsResponseModel({
                total: data.total,
                records: data.records.map((item) => new BlacklistReportResponseModel(item)),
            }),
        };
    }

    @ApiOkResponse({
        type: GetBlacklistReportsStatsResponseDto,
        description: 'Blacklist reports stats fetched successfully',
    })
    @Endpoint({
        command: GetBlacklistReportsStatsCommand,
        httpCode: HttpStatus.OK,
    })
    async getBlacklistReportsStats(): Promise<GetBlacklistReportsStatsResponseDto> {
        const result = await this.nodePluginService.getBlacklistReportsStats();

        const data = errorHandler(result);
        return {
            response: data,
        };
    }

    @ApiOkResponse({
        type: TruncateBlacklistReportsResponseDto,
        description: 'Blacklist reports truncated successfully',
    })
    @Endpoint({
        command: TruncateBlacklistReportsCommand,
        httpCode: HttpStatus.OK,
    })
    async truncateBlacklistReports(): Promise<TruncateBlacklistReportsResponseDto> {
        const result = await this.nodePluginService.truncateBlacklistReports();

        const data = errorHandler(result);
        return {
            response: data,
        };
    }
}
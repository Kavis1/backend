import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ConfigService } from '@nestjs/config';

import { NotificationsConfigService } from '@common/config/common-config';
import { TBlacklistEvents } from '@libs/contracts/constants';

import { BlacklistEvent } from '@integration-modules/notifications/interfaces';

import { TelegramBotLoggerQueueService } from '@queue/notifications/telegram-bot-logger';

import {
    BLACKLIST_EVENTS_TEMPLATES,
    BlacklistEventsTemplate,
} from './blacklist.events.templates';

@Injectable()
export class BlacklistEvents implements OnApplicationBootstrap {
    private readonly logger = new Logger(BlacklistEvents.name);
    private readonly chatId: string | undefined;
    private readonly threadId: string | undefined;
    private readonly panelDomain: string | undefined;

    constructor(
        private readonly eventEmitter: EventEmitter2,
        private readonly notificationsConfig: NotificationsConfigService,
        private readonly telegramQueue: TelegramBotLoggerQueueService,
        private readonly configService: ConfigService,
    ) {
        this.panelDomain = this.configService.get<string>('PANEL_DOMAIN');

        const chatId = this.configService.get<string>('TELEGRAM_NOTIFY_BLACKLIST');
        if (chatId) {
            [this.chatId, this.threadId] = chatId.split(':');
        }
    }

    onApplicationBootstrap(): void {
        this.registerEnabledListeners();
    }

    private registerEnabledListeners(): void {
        if (!this.chatId) return;

        for (const [eventName, template] of Object.entries(BLACKLIST_EVENTS_TEMPLATES)) {
            if (
                !this.notificationsConfig.isEnabled(eventName as TBlacklistEvents, 'telegram')
            ) {
                this.logger.debug(`Event "${eventName}" is not enabled for Telegram`);
                continue;
            }

            this.eventEmitter.on(eventName, (event: BlacklistEvent) =>
                this.handleEvent(event, template),
            );
        }
    }

    private async handleEvent(
        event: BlacklistEvent,
        template: BlacklistEventsTemplate,
    ): Promise<void> {
        const message = template(event, this.panelDomain);

        if (!message) return;

        await this.telegramQueue.addJobToSendTelegramMessage({
            message: message.message,
            chatId: this.chatId!,
            threadId: this.threadId,
            keyboard: message.keyboard,
        });
    }
}
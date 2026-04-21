import { TBlacklistEvents } from '@libs/contracts/constants';

import { IBlacklistReport } from '@modules/node-plugins/interfaces';
import { NodesEntity } from '@modules/nodes/entities/nodes.entity';
import { UserEntity } from '@modules/users/entities';

export class BlacklistEvent {
    data: {
        node: NodesEntity;
        user: UserEntity;
        report: IBlacklistReport;
    };
    eventName: TBlacklistEvents;
    constructor(
        data: {
            node: NodesEntity;
            user: UserEntity;
            report: IBlacklistReport;
        },
        eventName: TBlacklistEvents,
    ) {
        this.data = data;
        this.eventName = eventName;
    }
}
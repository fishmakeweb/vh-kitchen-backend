import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { OrderStatusUpdatedEvent } from '../../application/order/events/order-status-updated.event';
import { OrderCreatedEvent } from '../../application/order/events/order-created.event';

@Injectable()
@EventsHandler(OrderStatusUpdatedEvent, OrderCreatedEvent)
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class OrderGateway implements OnGatewayConnection, OnGatewayDisconnect, IEventHandler<any> {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(OrderGateway.name);

  handle(event: any) {
    if (event instanceof OrderStatusUpdatedEvent) {
      this.notifyOrderStatusChanged(event.orderId, event.newStatus, event);
    } else if (event instanceof OrderCreatedEvent) {
      this.notifyOrderStatusChanged(event.orderId, 'PENDING', event);
    }
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // Clients can subscribe to specific order updates
  @SubscribeMessage('subscribeToOrder')
  handleSubscribeToOrder(
    @MessageBody() orderId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`order_${orderId}`);
    this.logger.log(`Client ${client.id} subscribed to order_${orderId}`);
    return { event: 'subscribed', data: { orderId } };
  }

  // Method to be called by event handlers
  notifyOrderStatusChanged(orderId: string, status: string, payload: any) {
    this.server.to(`order_${orderId}`).emit('orderStatusChanged', {
      orderId,
      status,
      timestamp: new Date().toISOString(),
      ...payload,
    });
    this.logger.log(`Notified Order ${orderId} of status change to ${status}`);
  }
}

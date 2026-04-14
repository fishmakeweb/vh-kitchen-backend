import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EventTokenizationService {
  private readonly secretKey = 'fastfood-ai-super-secret-key-for-hmac'; // Should use env config in prod

  generateToken(eventPayload: any): string {
    const payloadString = JSON.stringify(eventPayload);
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(payloadString)
      .digest('hex');
  }

  verifyToken(payload: any, token: string): boolean {
    const expectedToken = this.generateToken(payload);
    return expectedToken === token;
  }
}

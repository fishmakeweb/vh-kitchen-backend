import { Connection } from 'mongoose';
import { PROFILE_MODEL_PROVIDER, DB_PROVIDER, AUTH_MODEL_PROVIDER, PRODUCT_MODEL_PROVIDER, ORDER_MODEL_PROVIDER, EVENT_TOKEN_MODEL_PROVIDER } from '@constants';
import { ProfileSchema } from './profile.model';
import { AuthSchema } from './auth.model';
import { ProductSchema } from './product.model';
import { OrderSchema } from './order.model';
import { EventTokenSchema } from './event-token.model';

export const modelProviders = [
  {
    provide: PROFILE_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Profile', ProfileSchema),
    inject: [DB_PROVIDER],
  },
  {
    provide: AUTH_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Auth', AuthSchema),
    inject: [DB_PROVIDER],
  },
  {
    provide: PRODUCT_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Product', ProductSchema),
    inject: [DB_PROVIDER],
  },
  {
    provide: ORDER_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('Order', OrderSchema),
    inject: [DB_PROVIDER],
  },
  {
    provide: EVENT_TOKEN_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('EventToken', EventTokenSchema),
    inject: [DB_PROVIDER],
  },
];

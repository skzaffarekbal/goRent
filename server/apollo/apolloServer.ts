import { Application, json, Request, Response } from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import { makeExecutableSchema } from '@graphql-tools/schema';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import { applyMiddleware } from 'graphql-middleware';
import { permissions } from '../middlewares/permissions';
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/use/ws';

import { carTypeDefs } from '../graphql/typeDefs/car.typeDefs';
import { carResolvers } from '../graphql/resolvers/car.resolvers';
import { userTypeDefs } from '../graphql/typeDefs/user.typeDefs';
import { userResolvers } from '../graphql/resolvers/user.resolvers';
import { bookingTypeDefs } from '../graphql/typeDefs/booking.typeDefs';
import { bookingResolvers } from '../graphql/resolvers/booking.resolvers';
import { paymentTypeDefs } from '../graphql/typeDefs/payment.typeDefs';
import { paymentResolvers } from '../graphql/resolvers/payment.resolvers';
import { webhookHandler } from '../controllers/payment.controller';
import { reviewResolver } from '../graphql/resolvers/review.resolvers';
import { reviewTypeDefs } from '../graphql/typeDefs/review.typeDefs';
import { faqResolver } from '../graphql/resolvers/faq.resolvers';
import { faqTypeDefs } from '../graphql/typeDefs/faq.typeDefs';
import { couponResolvers } from '../graphql/resolvers/coupon.resolvers';
import { couponTypeDefs } from '../graphql/typeDefs/coupon.typeDefs';

interface CustomJwtPayload {
  _id: string;
}

export async function startApolloServer(app: Application) {
  const typeDefs = [
    carTypeDefs,
    userTypeDefs,
    bookingTypeDefs,
    paymentTypeDefs,
    reviewTypeDefs,
    faqTypeDefs,
    couponTypeDefs,
  ];
  const resolvers = [
    carResolvers,
    userResolvers,
    bookingResolvers,
    paymentResolvers,
    reviewResolver,
    faqResolver,
    couponResolvers,
  ];

  const schema = makeExecutableSchema({
    typeDefs,
    resolvers,
  });

  const schemaWithMiddleware = applyMiddleware(schema, permissions);

  const httpServer = createServer(app);
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  });
  const serverCleanup = useServer(
    {
      schema: schemaWithMiddleware,
    },
    wsServer,
  );

  const apolloServer = new ApolloServer({
    schema: schemaWithMiddleware,
    plugins: [
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
  });

  await apolloServer.start();

  app.use(
    '/graphql',
    cors({
      credentials: true,
      origin: ['http://localhost:3000', process.env.FRONTEND_URL].filter(Boolean) as string[],
    }),
    json(),
    expressMiddleware(apolloServer, {
      context: async ({ req, res }: { req: Request; res: Response }) => {
        const token = req.cookies?.token;
        let user = null;
        if (token) {
          try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as CustomJwtPayload;
            user = await User.findById(decoded._id);

            if (!user) {
              throw new Error('User not found');
            }
          } catch (error) {
            throw new Error('Invalid or expired token');
          }
        }
        return {
          req,
          res,
          user,
        };
      },
    }),
  );

  app.post('/api/payment/webhook', async (req: Request, res: Response) => {
    const signature = req.headers['stripe-signature'];
    const rawBody = req.rawBody;

    const success = await webhookHandler(signature, rawBody);

    if (!success) {
      return res.status(400).json({ success: false });
    }

    return res.status(200).json({ success: true });
  });

  const PORT = process.env.PORT || 4000;
  httpServer.listen(PORT, () => {
    console.log(`Server started on port ${PORT} at http://localhost:${PORT}`);
  });
}

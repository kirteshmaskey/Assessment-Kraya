export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'this-is-jwt-secret-key-this-is-super-secret',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL ?? 'admin@kraya.com',
    phone: process.env.SUPER_ADMIN_PHONE ?? '+919876543210',
    password: process.env.SUPER_ADMIN_PASSWORD ?? 'Admin@123',
  },
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL ?? '60000', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT ?? '100', 10),
  },
});

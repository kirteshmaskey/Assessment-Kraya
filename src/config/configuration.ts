export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL ?? 'admin@kraya.com',
    phone: process.env.SUPER_ADMIN_PHONE ?? '+919876543210',
    password: process.env.SUPER_ADMIN_PASSWORD ?? 'Admin@123',
  },
});

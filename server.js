require('dotenv').config();

const app = require('./src/app');
const { connectDatabase } = require('./src/config/database');
const getJwtSecret = require('./src/config/jwt');
const seedAdmin = require('./src/config/seedAdmin');

async function startServer() {
  try {
    getJwtSecret();
    await connectDatabase();
    await seedAdmin();

    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`Сервер http://localhost:${port} мекенжайында іске қосылды`);
    });
  } catch (error) {
    if (error.safeDiagnostic) {
      console.error(error.safeDiagnostic);
    } else if (error.code === 'JWT_SECRET_INVALID') {
      console.error(error.message);
    } else {
      console.error('Сервер іске қосылмады: Admin конфигурациясын және жоғарыдағы баптауларды тексеріңіз.');
    }
    process.exit(1);
  }
}

startServer();

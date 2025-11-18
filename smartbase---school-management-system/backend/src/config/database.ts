import { Sequelize } from 'sequelize';
import { config } from 'dotenv';

config();

interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  dialect: 'postgres';
  pool: {
    max: number;
    min: number;
    acquire: number;
    idle: number;
  };
  logging: boolean | ((sql: string) => void);
}

// Multi-tenant database configuration
const dbConfig: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'smartbase_db',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  dialect: 'postgres',
  pool: {
    max: 20, // Maximum connections
    min: 5,  // Minimum connections
    acquire: 60000, // Max time to acquire connection
    idle: 10000, // Max idle time
  },
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
};

// Primary database connection
export const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    pool: dbConfig.pool,
    logging: dbConfig.logging,
  }
);

// Read replica for reporting queries (optional)
export const readReplica = process.env.DB_READ_REPLICA_HOST
  ? new Sequelize(
      dbConfig.database,
      dbConfig.username,
      dbConfig.password,
      {
        host: process.env.DB_READ_REPLICA_HOST,
        port: parseInt(process.env.DB_READ_REPLICA_PORT || '5432'),
        dialect: dbConfig.dialect,
        pool: { max: 10, min: 2, acquire: 30000, idle: 10000 },
        logging: false,
      }
    )
  : sequelize;

// Test database connection
export const testConnection = async (): Promise<boolean> => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    return false;
  }
};

// Multi-tenant schema switching
export const switchSchema = (schoolId: string) => {
  return sequelize.query(`SET search_path TO school_${schoolId}, public`);
};

export default sequelize;

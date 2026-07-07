import dotenv from 'dotenv';

export interface AppConfig {
  environment: string;
  port: number;
  dbUrl: string;
  accessTokenSecret: string;
  clientUrl: string;
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
}

// Load environment variables
dotenv.config({ quiet: true });

function getEnvVariable(key: string): string {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV !== 'test') {
    throw new Error(`Environment variable ${key} is not defined`);
  }
  return value || '';
}

const config: AppConfig = {
  environment: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  dbUrl: getEnvVariable('DB_URL'),
  accessTokenSecret: getEnvVariable('ACCESS_TOKEN_SECRET'),
  clientUrl: process.env.CLIENT_URL || '*',
  // Optional until radiology report uploads are implemented
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || ''
};

export default config;

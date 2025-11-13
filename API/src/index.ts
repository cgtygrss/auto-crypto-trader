import express, { Application } from 'express';      
import http from 'http';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { responseHandler, errorHandler } from './middlewares/responseHandler';
import apiRoutes from './routes';

// Load environment variables FIRST
dotenv.config();

// Configuration
const PORT = process.env.PORT || 8080;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/auto-crypto-trader';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize Express app
const app: Application = express();
const server = http.createServer(app);

// CORS Configuration
const corsOptions = {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    optionsSuccessStatus: 200
};

// Middleware
app.use(compression()); // Compress responses
app.use(cors(corsOptions));
app.use(bodyParser.json({ limit: '10mb' })); // Add size limit
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Disable x-powered-by header for security
app.disable('x-powered-by');

// Response handler middleware - MUST be before routes
app.use(responseHandler);

// Root route
app.get('/', (req, res) => {
    res.sendSuccess({ 
        message: 'Welcome to Auto Crypto Trader API',
        version: '1.0.0',
        environment: NODE_ENV,
        endpoints: {
            health: '/api/health',
            auth: '/api/auth',
            users: '/api/users',
            accounts: '/api/accounts',
            solana: '/api/solana'
        }
    }, 'API is running');
});

// Mount API routes
app.use('/api', apiRoutes);

// 404 handler for undefined routes
app.use((req, res) => {
    res.sendNotFound(`Route ${req.method} ${req.path} not found`);
});

// Error handler middleware - MUST be last
app.use(errorHandler);

// Database connection with retry logic
const connectDB = async (retries = 5): Promise<void> => {
    try {
        mongoose.set('strictQuery', false);
        
        await mongoose.connect(MONGO_URL, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        console.log(`✅ MongoDB connected successfully`);
        
        mongoose.connection.on('error', (err) => {
            console.error(`❌ MongoDB connection error: ${err}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB reconnected');
        });

    } catch (error) {
        console.error(`❌ MongoDB connection failed: ${error}`);
        
        if (retries > 0) {
            console.log(`🔄 Retrying connection... (${retries} attempts left)`);
            await new Promise(resolve => setTimeout(resolve, 5000));
            return connectDB(retries - 1);
        } else {
            console.error('❌ Failed to connect to MongoDB after multiple attempts');
            process.exit(1);
        }
    }
};

// Start server
const startServer = async (): Promise<void> => {
    try {
        // Connect to database first
        await connectDB();

        // Start listening
        server.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📝 Environment: ${NODE_ENV}`);
            console.log(`🔥 Press CTRL+C to stop`);
        });

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Graceful shutdown
const gracefulShutdown = async (signal: string): Promise<void> => {
    console.log(`\n⚠️  ${signal} received, starting graceful shutdown...`);

    server.close(async () => {
        console.log('🔒 HTTP server closed');

        try {
            await mongoose.connection.close();
            console.log('🔒 MongoDB connection closed');
            console.log('✅ Graceful shutdown completed');
            process.exit(0);
        } catch (error) {
            console.error('❌ Error during shutdown:', error);
            process.exit(1);
        }
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
        console.error('⚠️  Forcing shutdown after timeout');
        process.exit(1);
    }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    gracefulShutdown('Unhandled Rejection');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    gracefulShutdown('Uncaught Exception');
});

// Start the application
startServer();

export default app;
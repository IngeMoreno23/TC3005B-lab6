// Use dotenv.config() to load at entry point of the application

export const env = {
    server: {
        PORT: Number(process.env.PORT) || 3000 ,
    },
    database: {
        URL: process.env.DATABASE_URL || '',
    },
    ollama: {
        URL: process.env.OLLAMA_URL || 'http://localhost:11434',
    }

}
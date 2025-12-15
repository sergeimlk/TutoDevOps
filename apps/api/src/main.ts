import { NestFactory } from '@nestjs/core';
import { Module, Controller, Get } from '@nestjs/common';
import { Task, TASK_STATUS } from '@task-sync/shared';

@Controller('tasks')
class AppController {
    @Get()
    getTasks(): Task[] {
        return [
            {
                id: '1',
                title: 'Learn Monorepo',
                completed: false,
                createdAt: new Date().toISOString(),
            },
        ];
    }
}

@Module({
    controllers: [AppController],
})
class AppModule { }

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    console.log(`API running on http://localhost:3000`);
    await app.listen(3000);
}
bootstrap();

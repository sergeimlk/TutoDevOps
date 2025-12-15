#!/usr/bin/env node
import { Command } from 'commander';
import { TASK_STATUS } from '@task-sync/shared';

const program = new Command();

program
    .name('task-cli')
    .description('CLI for TaskSync')
    .version('0.0.0');

program.command('status')
    .description('List available task statuses')
    .action(() => {
        console.log('Available Statuses:');
        Object.keys(TASK_STATUS).forEach(status => {
            console.log(`- ${status}`);
        });
    });

program.parse();

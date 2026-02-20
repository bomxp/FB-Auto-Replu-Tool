import chalk from 'chalk';

const logger = {
  info: (agent, msg) => {
    console.log(chalk.cyan(`[${agent}]`) + ' ' + msg);
  },
  success: (agent, msg) => {
    console.log(chalk.green(`[${agent}]`) + ' ' + msg);
  },
  warn: (agent, msg) => {
    console.log(chalk.yellow(`[${agent}]`) + ' ' + msg);
  },
  error: (agent, msg) => {
    console.log(chalk.red(`[${agent}]`) + ' ' + msg);
  },
  divider: () => {
    console.log(chalk.gray('─'.repeat(60)));
  },
  comment: (index, text) => {
    console.log(chalk.bold.white(`\n💬 Comment #${index + 1}:`));
    console.log(chalk.white(`   ${text}`));
  },
  reply: (text) => {
    console.log(chalk.bold.green(`✏️  Reply:`));
    console.log(chalk.green(`   ${text}`));
  },
  prompt: (msg) => {
    process.stdout.write(chalk.yellow(msg));
  },
};

export default logger;

// Stand-in for the shop's `#/utils/logger.server`.
const noop = () => {};
const logger = {
  debug: noop,
  info: noop,
  warn: noop,
  error: noop,
  child: () => logger,
};

export default logger;

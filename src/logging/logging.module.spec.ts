import { prettyTransport } from '@/logging/logging.module';

describe('prettyTransport', () => {
  it('pretty-prints in development', () => {
    expect(prettyTransport('development')).toMatchObject({ target: 'pino-pretty' });
  });

  it.each(['production', 'test'] as const)('emits plain JSON in %s', (nodeEnv) => {
    expect(prettyTransport(nodeEnv)).toBeUndefined();
  });

  // The runtime image ships no devDependencies. A host that sets NODE_ENV=development
  // there used to crash the service at boot.
  it('falls back to JSON in development when the pretty printer is not installed', () => {
    expect(prettyTransport('development', 'a-module-that-is-not-installed')).toBeUndefined();
  });
});

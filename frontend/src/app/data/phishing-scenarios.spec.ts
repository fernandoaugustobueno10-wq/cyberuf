import { PHISHING_SCENARIOS } from './phishing-scenarios';

describe('Phishing scenarios', () => {
  it('should contain ten educational scenarios', () => {
    expect(PHISHING_SCENARIOS.length).toBe(10);
  });

  it('should contain unique scenario identifiers', () => {
    const ids = PHISHING_SCENARIOS.map(
      (scenario) => scenario.id,
    );

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should contain five legitimate scenarios', () => {
    const legitimate = PHISHING_SCENARIOS.filter(
      (scenario) =>
        scenario.classification === 'legitimate',
    );

    expect(legitimate.length).toBe(5);
  });

  it('should contain five suspicious scenarios', () => {
    const suspicious = PHISHING_SCENARIOS.filter(
      (scenario) =>
        scenario.classification === 'suspicious',
    );

    expect(suspicious.length).toBe(5);
  });

  it('should contain all supported scenario types', () => {
    const types = new Set(
      PHISHING_SCENARIOS.map(
        (scenario) => scenario.type,
      ),
    );

    expect(types.has('email')).toBe(true);
    expect(types.has('message')).toBe(true);
    expect(types.has('website')).toBe(true);
  });

  it('should provide educational feedback for every scenario', () => {
    for (const scenario of PHISHING_SCENARIOS) {
      expect(scenario.explanation.trim().length)
        .toBeGreaterThan(0);

      expect(scenario.indicators.length)
        .toBeGreaterThan(0);

      expect(scenario.recommendation.trim().length)
        .toBeGreaterThan(0);
    }
  });

  it('should only use reserved domains in displayed URLs', () => {
    for (const scenario of PHISHING_SCENARIOS) {
      if (scenario.displayedUrl) {
        const url = new URL(scenario.displayedUrl);

        expect(url.protocol).toBe('https:');
        expect(url.hostname.endsWith('.example'))
          .toBe(true);
      }
    }
  });

  it('should only use fictional email domains', () => {
    for (const scenario of PHISHING_SCENARIOS) {
      if (scenario.sender.includes('@')) {
        expect(scenario.sender.endsWith('.example'))
          .toBe(true);
      }
    }
  });
});
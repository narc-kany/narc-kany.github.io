(function (APPS) {
  'use strict';
  var api = APPS.module('app.attentionSandbox.samples', function () {
    return {
      LIMITS: Object.freeze({ maxTokens: 16, dim: 16, minTemperature: 0.2, maxTemperature: 3 }),
      DEFAULTS: Object.freeze({ sample: 'cat', head: 'content', temperature: 1, causal: false }),
      SAMPLES: [
        { id: 'cat', name: 'The cat and the mat', text: 'The cat sat on the mat because it was warm.' },
        { id: 'agent', name: 'An agent at work', text: 'The agent reads the plan, calls a tool, then checks the result.' },
        { id: 'bank', name: 'Two kinds of bank', text: 'She sat on the river bank near the bank.' },
      ],
      HEADS: [
        { id: 'content', name: 'Content', description: 'Favours repeats of the same word; other weights come from seeded vectors.' },
        { id: 'previous', name: 'Previous token', description: 'Favours the token just before the query.' },
        { id: 'self', name: 'Self', description: 'Favours the query token itself.' },
        { id: 'punctuation', name: 'Punctuation', description: 'Favours punctuation marks.' },
      ],
    };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);

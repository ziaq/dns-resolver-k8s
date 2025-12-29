export const resolveRequestSchema = {
  type: 'array',
  minItems: 1,
  maxItems: 1000,
  items: {
    type: 'object',
    required: ['checkingDomain', 'directive'],
    properties: {
      checkingDomain: {
        type: 'string',
        minLength: 1,
        maxLength: 253,
        pattern: '^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$',
      },
      directive: {
        type: 'string',
        minLength: 1,
        maxLength: 253,
      },
    },
  },
} as const;

export const resolveResponseSchema = {
  type: 'array',
  items: {
    type: 'object',
    required: ['checkingDomain', 'directive'],
    properties: {
      checkingDomain: {
        type: 'string',
      },
      directive: {
        type: 'string',
      },
    },
  },
} as const;

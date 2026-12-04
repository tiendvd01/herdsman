export function runtimeContract(contract) {
  const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const ruleFor = (rules, key) => Object.hasOwn(rules, key) ? rules[key] : undefined;

  function matches(value, rule) {
    if (typeof rule === 'string') {
      if (rule.endsWith('|null')) return value === null || matches(value, rule.slice(0, -5));
      if (rule.startsWith('$')) return matches(value, contract.definitions[rule]);
      if (rule === 'any') return true;
      if (rule === 'object') return record(value);
      if (rule === 'integer') return Number.isSafeInteger(value) && value >= 0;
      if (rule === 'number') return Number.isFinite(value);
      return (rule === 'string' || rule === 'boolean') && typeof value === rule;
    }
    if (Array.isArray(rule)) {
      return rule.length === 1
        ? Array.isArray(value) && value.every((item) => matches(item, rule[0]))
        : rule.includes(value);
    }
    if (Object.hasOwn(rule, '@kind')) {
      if (!record(value) || typeof value.kind !== 'string' || !value.kind) return false;
      const variant = ruleFor(rule['@kind'], value.kind);
      return variant === undefined || matches(value, variant);
    }
    return record(value) && Object.entries(rule).every(([key, fieldRule]) => {
      const optional = key.endsWith('?');
      const field = optional ? key.slice(0, -1) : key;
      return Object.hasOwn(value, field) ? matches(value[field], fieldRule) : optional;
    });
  }

  function validCommand(value) {
    if (!record(value) || typeof value.cmd !== 'string' || value.cmd.length === 0) return false;
    if (Object.hasOwn(value, 'req') && typeof value.req !== 'string' && !matches(value.req, 'integer')) return false;
    const rule = ruleFor(contract.commands, value.cmd);
    return rule === undefined || matches(value, rule);
  }

  function validReply(value) {
    if (!record(value) || typeof value.type !== 'string') return false;
    const rule = ruleFor(contract.replies, value.type);
    return rule !== undefined && matches(value, rule);
  }

  function eventDisposition(value) {
    if (!record(value) || !matches(value, { type: 'string', seq: 'integer|null', ts: 'integer', 'required?': 'boolean' })
        || !value.type || value.seq === 0) return 'invalid';
    const rule = ruleFor(contract.events, value.type);
    if (rule === undefined) return value.required === true ? 'unsupported' : 'optional';
    return matches(value, rule) ? 'known' : 'invalid';
  }

  return { proto: contract.proto, validCommand, validReply, eventDisposition };
}

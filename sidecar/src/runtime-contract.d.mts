export function runtimeContract(contract: unknown): {
  proto: number;
  validCommand(value: unknown): boolean;
  validReply(value: unknown): boolean;
  eventDisposition(value: unknown): 'known' | 'optional' | 'unsupported' | 'invalid';
};

export const generateId = (prefix: string = "node"): string => {
  return `${prefix}_${globalThis.crypto.randomUUID()}`;
};

export function parseHexBytes(data: string) {
  const values = data.trim().split(/\s+/);
  if (!values.every(value => /^(?:0x)?[0-9a-f]{1,2}$/i.test(value))) {
    throw new Error("HEX 格式错误，请用空格分隔字节，例如 48 65 6C 6C 6F");
  }
  return Buffer.from(values.map(value => Number.parseInt(value, 16)));
}

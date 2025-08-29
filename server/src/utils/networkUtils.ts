import { isIP } from 'net';

export function isPrivateIP(hostname: string): boolean {
  // Check if it's an IP address
  if (!isIP(hostname)) {
    return false; // Not an IP, so not a private IP
  }

  // Convert to number for comparison
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4) {
    return false;
  }

  const ip = (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3];

  // Private IP ranges:
  // 10.0.0.0/8
  // 172.16.0.0/12
  // 192.168.0.0/16
  // 127.0.0.0/8 (loopback)
  // 169.254.0.0/16 (link-local)
  // 0.0.0.0/8 (reserved)
  // 224.0.0.0/4 (multicast)
  // 240.0.0.0/4 (reserved)

  return (
    (ip >= 0x0A000000 && ip <= 0x0AFFFFFF) || // 10.0.0.0/8
    (ip >= 0xAC100000 && ip <= 0xAC1FFFFF) || // 172.16.0.0/12
    (ip >= 0xC0A80000 && ip <= 0xC0A8FFFF) || // 192.168.0.0/16
    (ip >= 0x7F000000 && ip <= 0x7FFFFFFF) || // 127.0.0.0/8
    (ip >= 0xA9FE0000 && ip <= 0xA9FEFFFF) || // 169.254.0.0/16
    (ip >= 0x00000000 && ip <= 0x00FFFFFF) || // 0.0.0.0/8
    (ip >= 0xE0000000 && ip <= 0xEFFFFFFF) || // 224.0.0.0/4
    (ip >= 0xF0000000 && ip <= 0xFFFFFFFF)    // 240.0.0.0/4
  );
}

import * as crypto from 'crypto';
import { PayosWebhookDataPayload } from './payos-spike.types';

const DEFAULT_SANDBOX_CHECKSUM = 'labodc_payos_sandbox_checksum_secret_2026';

export function getPayosChecksumKey(): string {
  const configured = process.env.PAYOS_CHECKSUM_KEY?.trim();
  if (process.env.PAYMENT_MODE === 'PRODUCTION') {
    if (
      !configured ||
      configured === DEFAULT_SANDBOX_CHECKSUM ||
      configured === 'labodc_payos_sandbox_checksum_2026' ||
      configured.startsWith('CHANGE_ME_')
    ) {
      throw new Error(
        'PAYOS_CHECKSUM_KEY thật từ PayOS bắt buộc phải được cấu hình khi PAYMENT_MODE=PRODUCTION.',
      );
    }
    return configured;
  }
  return configured || DEFAULT_SANDBOX_CHECKSUM;
}

export function createPayosOrderSignature(params: {
  amount: number;
  cancelUrl: string;
  description: string;
  orderCode: number;
  returnUrl: string;
  checksumKey?: string;
}): string {
  const key = params.checksumKey || getPayosChecksumKey();
  const canonicalData = [
    `amount=${params.amount}`,
    `cancelUrl=${params.cancelUrl}`,
    `description=${params.description}`,
    `orderCode=${params.orderCode}`,
    `returnUrl=${params.returnUrl}`,
  ].join('&');

  return crypto.createHmac('sha256', key).update(canonicalData).digest('hex');
}

function formatPayosValue(val: unknown): string {
  if (val === undefined || val === null) {
    return '';
  }
  if (Array.isArray(val)) {
    return JSON.stringify(
      val.map((item) =>
        item && typeof item === 'object' && !Array.isArray(item)
          ? sortObjectKeysAscii(item as Record<string, unknown>)
          : item,
      ),
    );
  }
  if (typeof val === 'object') {
    return JSON.stringify(sortObjectKeysAscii(val as Record<string, unknown>));
  }
  return String(val);
}

function sortObjectKeysAscii(
  obj: Record<string, unknown>,
): Record<string, unknown> {
  return Object.keys(obj)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .reduce<Record<string, unknown>>((acc, key) => {
      acc[key] = obj[key];
      return acc;
    }, {});
}

export function createPayosWebhookSignature(
  data: PayosWebhookDataPayload,
  checksumKey?: string,
): string {
  const key = checksumKey || getPayosChecksumKey();
  // Chuẩn PayOS v2: giữ nguyên mọi key (kể cả giá trị null/undefined -> chuỗi rỗng)
  // và sắp xếp khóa theo thứ tự bảng chữ cái ASCII chuẩn.
  const sortedEntries = Object.keys(data)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map(
      (k) =>
        `${k}=${formatPayosValue((data as unknown as Record<string, unknown>)[k])}`,
    )
    .join('&');

  return crypto.createHmac('sha256', key).update(sortedEntries).digest('hex');
}

export function verifyPayosWebhookSignature(
  data: PayosWebhookDataPayload,
  signature: string,
  checksumKey?: string,
): boolean {
  if (!signature || typeof signature !== 'string') {
    return false;
  }
  const expected = createPayosWebhookSignature(data, checksumKey);
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature.trim(), 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
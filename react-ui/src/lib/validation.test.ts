import { describe, expect, it } from 'vitest';

import {
  normalizeName,
  validateContent,
  validateEmailLength,
  validateFullName,
  validateNewPassword,
} from './validation';

describe('validateFullName', () => {
  it('chuẩn hoá khoảng trắng thừa', () => {
    expect(normalizeName('  Nguyễn   Văn \t An ')).toBe('Nguyễn Văn An');
    expect(validateFullName('  Nguyễn   Văn   An ')).toBeNull();
  });

  it('bắt buộc nhập, không chỉ khoảng trắng', () => {
    expect(validateFullName('')).toBe('validation.nameRequired');
    expect(validateFullName('        ')).toBe('validation.nameRequired');
  });

  it('chỉ cho chữ cái Unicode, khoảng trắng, nháy đơn và gạch nối', () => {
    expect(validateFullName("Anne-Marie O'Neil")).toBeNull();
    for (const bad of ['Nguyễn Văn An 2', 'Nguyễn_Văn_An', 'Nguyễn Văn An.', 'An - - Bình']) {
      expect(validateFullName(bad)).toBe('validation.nameChars');
    }
  });

  it('dài 8–20 ký tự sau khi chuẩn hoá', () => {
    expect(validateFullName('An Bình')).toBe('validation.nameLength');
    expect(validateFullName('Nguyễn Văn An Bình Minh Phúc')).toBe('validation.nameLength');
  });
});

describe('độ dài ô nhập', () => {
  it('email và mật khẩu 8–20', () => {
    expect(validateEmailLength('a@b.vn')).toBe('validation.emailLength');
    expect(validateEmailLength('abc@ex.vn')).toBeNull();
    expect(validateNewPassword('a'.repeat(7))).toBe('validation.passwordLength');
    expect(validateNewPassword('a'.repeat(20))).toBeNull();
    expect(validateNewPassword('a'.repeat(21))).toBe('validation.passwordLength');
  });

  it('nội dung 8–200, mô tả tuỳ chọn được để trống', () => {
    expect(validateContent('ngắn')).toBe('validation.contentLength');
    expect(validateContent('a'.repeat(201))).toBe('validation.contentLength');
    expect(validateContent('Nội dung hợp lệ')).toBeNull();
    expect(validateContent('', true)).toBeNull();
  });
});

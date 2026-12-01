import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { I18nProvider } from '@/i18n';

import { ImageField, MAX_IMAGE_BYTES } from './ImageField';
import { Poster } from './Poster';

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

describe('Poster with a real image (MOV-006)', () => {
  it('shows the uploaded image instead of the generated art', () => {
    const { container } = wrap(
      <Poster title="Phim A" hue={10} src="/api/v1/movies/1/poster?v=2" />,
    );
    expect(container.querySelector('img')).toHaveAttribute('src', '/api/v1/movies/1/poster?v=2');
    expect(container.querySelector('.poster__initial')).toBeNull();
    expect(screen.getByRole('img', { name: 'Phim A' })).toBeInTheDocument();
  });

  it('keeps the generated poster when there is no image', () => {
    const { container } = wrap(<Poster title="Phim A" hue={10} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.poster__initial')?.textContent).toBe('P');
  });

  it('never puts the title into markup when an image is shown', () => {
    const payload = '"><img src=x onerror="window.__xss=1">';
    const { container } = wrap(<Poster title={payload} hue={10} src="/a.webp" />);
    expect(container.querySelectorAll('img')).toHaveLength(1); // chỉ ảnh poster
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', payload);
  });
});

function Harness({ current }: { current?: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [removed, setRemoved] = useState(false);
  return (
    <ImageField
      label="Ảnh poster"
      hint="gợi ý"
      aspect="poster"
      currentUrl={current}
      file={file}
      removed={removed}
      onPick={(f) => {
        setFile(f);
        setRemoved(false);
      }}
      onRemove={() => {
        setFile(null);
        setRemoved(true);
      }}
    />
  );
}

describe('ImageField (ADM-009)', () => {
  it('shows the existing image and lets the admin remove it', () => {
    const { container } = wrap(<Harness current="/api/v1/movies/1/poster?v=1" />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/api/v1/movies/1/poster?v=1');
    fireEvent.click(screen.getByRole('button', { name: 'Xoá ảnh' }));
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText(/Chưa có ảnh/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chọn ảnh' })).toBeInTheDocument();
  });

  it('previews a picked image through a data: URL (CSP forbids blob:)', async () => {
    const { container } = wrap(<Harness />);
    const input = screen.getByLabelText('Ảnh poster') as HTMLInputElement;
    const file = new File([new Uint8Array([137, 80, 78, 71])], 'p.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toMatch(/^data:image\/png/),
    );
    expect(screen.getByRole('button', { name: 'Đổi ảnh' })).toBeInTheDocument();
  });

  it('rejects wrong types and oversized files before anything is accepted', () => {
    const { container } = wrap(<Harness />);
    const input = screen.getByLabelText('Ảnh poster') as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' })] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Ảnh không hợp lệ');
    expect(container.querySelector('img')).toBeNull();
    const big = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], 'big.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [big] } });
    expect(screen.getByRole('alert')).toHaveTextContent('Ảnh quá lớn');
    expect(container.querySelector('img')).toBeNull();
  });
});

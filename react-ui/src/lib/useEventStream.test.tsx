import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useEventStream } from './useEventStream';

class FakeSource {
  static instances: FakeSource[] = [];
  listeners = new Map<string, () => void>();
  closed = false;
  constructor(
    readonly url: string,
    readonly init?: EventSourceInit,
  ) {
    FakeSource.instances.push(this);
  }
  addEventListener(name: string, fn: () => void) {
    this.listeners.set(name, fn);
  }
  emit(name: string) {
    this.listeners.get(name)?.();
  }
  close() {
    this.closed = true;
  }
}

function Probe({ path, onChange }: { path: string | null; onChange: () => void }) {
  useEventStream(path, onChange);
  return null;
}

describe('useEventStream', () => {
  beforeEach(() => {
    FakeSource.instances = [];
    vi.stubGlobal('EventSource', FakeSource);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('opens a same-origin stream with credentials and reacts to "changed"', () => {
    const onChange = vi.fn();
    render(<Probe path="/stream/admin" onChange={onChange} />);
    const source = FakeSource.instances[0]!;
    expect(source.url).toBe('/api/v1/stream/admin');
    expect(source.init?.withCredentials).toBe(true);
    source.emit('changed');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('skips the first "ready" (data just loaded) but refetches on reconnect', () => {
    const onChange = vi.fn();
    render(<Probe path="/stream/me" onChange={onChange} />);
    const source = FakeSource.instances[0]!;
    source.emit('ready');
    expect(onChange).not.toHaveBeenCalled();
    source.emit('ready'); // nối lại sau khi mất kết nối
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('opens nothing without a path and closes the stream on unmount', () => {
    const { unmount, rerender } = render(<Probe path={null} onChange={() => {}} />);
    expect(FakeSource.instances).toHaveLength(0);
    rerender(<Probe path="/stream/me" onChange={() => {}} />);
    expect(FakeSource.instances).toHaveLength(1);
    unmount();
    expect(FakeSource.instances[0]!.closed).toBe(true);
  });

  it('does not crash where EventSource is unavailable', () => {
    vi.unstubAllGlobals();
    vi.stubGlobal('EventSource', undefined);
    expect(() => render(<Probe path="/stream/me" onChange={() => {}} />)).not.toThrow();
  });
});

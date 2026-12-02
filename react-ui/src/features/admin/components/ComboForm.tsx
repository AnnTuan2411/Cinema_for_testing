import { useId, useState, type FormEvent } from 'react';

import { Button, Field, FieldShell, ImageField, Select } from '@/components/ui';
import {
  COMBO_KINDS,
  comboImageUrl,
  type Combo,
  type ComboInput,
  type ComboKind,
} from '@/features/concessions';
import { useI18n } from '@/i18n';
import { validateContent } from '@/lib/validation';

import type { ImageChange } from '../types';
import './Admin.css';

interface ComboFormProps {
  initial: Combo | null;
  busy: boolean;
  error: string | null;
  onSubmit: (input: ComboInput, image: ImageChange) => void;
  onCancel: () => void;
}

/** ADM-008: thêm/sửa combo. Tên và mô tả chỉ hiển thị dạng text. */
export function ComboForm({ initial, busy, error, onSubmit, onCancel }: ComboFormProps) {
  const { t } = useI18n();
  const kindId = useId();
  const descId = useId();

  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [price, setPrice] = useState(String(initial?.price_vnd ?? 79000));
  const [kind, setKind] = useState<ComboKind>(initial?.kind ?? 'combo');
  const [hue, setHue] = useState(String(initial?.hue ?? 30));
  const [order, setOrder] = useState(String(initial?.sort_order ?? 0));
  const [active, setActive] = useState(initial?.is_active ?? true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateContent(description, true);
    setLocalError(invalid ? t(invalid) : null);
    if (invalid) return;
    onSubmit(
      {
        name: name.trim(),
        description: description.trim(),
        price_vnd: Number(price),
        kind,
        hue: Number(hue),
        sort_order: Number(order),
        is_active: active,
      },
      { file: imageFile, remove: imageRemoved },
    );
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <ImageField
        label={t('admin.image.combo')}
        hint={t('admin.image.comboHint')}
        aspect="wide"
        currentUrl={initial ? comboImageUrl(initial) : undefined}
        file={imageFile}
        removed={imageRemoved}
        onPick={(file) => {
          setImageFile(file);
          setImageRemoved(false);
        }}
        onRemove={() => {
          setImageFile(null);
          setImageRemoved(true);
        }}
      />
      <Field
        label={t('admin.combo.name')}
        required
        maxLength={80}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <FieldShell label={t('admin.combo.description')} htmlFor={descId}>
        <textarea
          id={descId}
          maxLength={200}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FieldShell>
      <p className="admin-note">{t('admin.notice.plainText')}</p>
      <div className="admin-form__grid">
        <Field
          label={t('admin.combo.price')}
          type="number"
          min={5000}
          max={2000000}
          step={1000}
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <FieldShell label={t('admin.combo.kind')} htmlFor={kindId}>
          <Select
            id={kindId}
            value={kind}
            onValueChange={(v) => setKind(v as ComboKind)}
            options={COMBO_KINDS.map((k) => ({ value: k, label: t(`concessions.kind.${k}`) }))}
          />
        </FieldShell>
        <Field
          label={t('admin.f.hue')}
          type="number"
          min={0}
          max={359}
          required
          value={hue}
          onChange={(e) => setHue(e.target.value)}
        />
        <Field
          label={t('admin.combo.order')}
          type="number"
          min={0}
          max={1000}
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        />
      </div>
      <label className="admin-form__check">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        {t('admin.combo.active')}
      </label>
      {(localError ?? error) ? (
        <p className="admin-error" role="alert">
          {localError ?? error}
        </p>
      ) : null}
      <div className="admin-form__actions">
        <Button type="submit" disabled={busy || !name.trim()}>
          {t('common.save')}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
}

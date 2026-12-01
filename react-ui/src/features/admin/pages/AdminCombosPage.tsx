import { useMemo, useState } from 'react';

import { Button, ErrorState, Icon, IconButton, Spinner, useScrollToElement } from '@/components/ui';
import { ComboArt, comboImageUrl, type Combo } from '@/features/concessions';
import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { ComboForm } from '../components/ComboForm';
import { DataTable, type Column } from '../components/DataTable';
import { PartialSaveError, useAdminCombos, useDeleteCombo, useSaveCombo } from '../hooks';
import { useEditor } from '../useEditor';
import '../components/Admin.css';

export default function AdminCombosPage() {
  const { t, tError, locale } = useI18n();
  const combos = useAdminCombos();
  const save = useSaveCombo();
  const remove = useDeleteCombo();
  const editor = useEditor<Combo>();
  const [error, setError] = useState<string | null>(null);
  const formRef = useScrollToElement<HTMLDivElement>(editor.openKey);

  const fail = (e: unknown) => setError(tError(e instanceof ApiError ? e.code : 'unknown'));
  const { open, close } = editor;

  const columns = useMemo<Column<Combo>[]>(
    () => [
      {
        key: 'name',
        header: t('admin.combo.name'),
        className: 'admin-table__media',
        sortValue: (c) => c.name,
        render: (c) => (
          <>
            <span className="admin-thumb admin-thumb--wide">
              <ComboArt kind={c.kind} hue={c.hue} src={comboImageUrl(c)} />
            </span>
            <span>
              {c.name}
              <br />
              <span className="admin-note">{c.description}</span>
            </span>
          </>
        ),
      },
      {
        key: 'kind',
        header: t('admin.combo.kind'),
        sortValue: (c) => t(`concessions.kind.${c.kind}`),
        render: (c) => t(`concessions.kind.${c.kind}`),
      },
      {
        key: 'price',
        header: t('admin.table.comboPrice'),
        sortValue: (c) => c.price_vnd,
        render: (c) => formatVnd(c.price_vnd, locale),
      },
      {
        key: 'status',
        header: t('movies.statusLabel'),
        sortValue: (c) => (c.is_active ? 1 : 0),
        render: (c) => (
          <span className={`admin-badge${c.is_active ? '' : ' admin-badge--off'}`}>
            {c.is_active ? t('admin.combo.on') : t('admin.combo.off')}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        render: (c) => (
          <div className="admin-table__actions">
            <IconButton
              icon="edit"
              label={t('common.edit')}
              onClick={() => {
                setError(null);
                open(c);
              }}
            />
            <IconButton
              icon="trash"
              label={t('common.delete')}
              variant="danger"
              onClick={() => {
                if (window.confirm(t('admin.confirmDelete'))) {
                  setError(null);
                  remove.mutate(c.id, { onError: fail });
                }
              }}
            />
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fail`/`remove` ổn định theo ngữ cảnh
    [t, locale, open],
  );

  if (combos.isPending) return <Spinner />;
  if (combos.error || !combos.data) {
    return <ErrorState message={tError('unknown')} onRetry={() => void combos.refetch()} />;
  }

  const editing = editor.editing;

  return (
    <DataTable
      label={t('admin.nav.combos')}
      rows={combos.data}
      columns={columns}
      rowKey={(c) => c.id}
      searchText={(c) => `${c.name} ${c.description}`}
      searchPlaceholder={t('admin.combos.search')}
      toolbar={
        <>
          <Button
            className="btn--with-icon"
            onClick={() => {
              setError(null);
              open('new');
            }}
          >
            {t('common.add')}
            <Icon name="plus" />
          </Button>
          {error && editing === null ? <p className="admin-error">{error}</p> : null}
        </>
      }
      beforeTable={
        editing !== null ? (
          <div ref={formRef} className="admin-form-anchor">
            <ComboForm
              key={editing === 'new' ? 'new' : editing.id}
              initial={editing === 'new' ? null : editing}
              busy={save.isPending}
              error={error}
              onCancel={close}
              onSubmit={(input, image) => {
                setError(null);
                save.mutate(
                  { id: editing === 'new' ? null : editing.id, input, image },
                  {
                    onSuccess: close,
                    onError: (e) => {
                      if (e instanceof PartialSaveError) {
                        open(e.item as Combo); // combo đã lưu, chỉ ảnh lỗi: sửa tiếp để khỏi tạo trùng
                        fail(e.cause);
                      } else fail(e);
                    },
                  },
                );
              }}
            />
          </div>
        ) : null
      }
    />
  );
}

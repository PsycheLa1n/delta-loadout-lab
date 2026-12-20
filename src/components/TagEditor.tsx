import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, RotateCcw, X } from 'lucide-react';
import { TAG_DEFINITIONS } from '../data/tags';
import type { Profile, TagId } from '../types';
import { TagIcon } from './TagIcon';

interface TagEditorProps {
  profile: Profile;
  onClose: () => void;
  onSave: (tags: TagId[]) => void;
}

export function TagEditor({ profile, onClose, onSave }: TagEditorProps) {
  const [draft, setDraft] = useState<TagId[]>([...profile.tags]);
  const [notice, setNotice] = useState('');
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const toggle = (tagId: TagId) => {
    setNotice('');
    if (draft.includes(tagId)) {
      if (draft.length === 1) {
        setNotice('至少保留一个标签，这样推荐引擎才知道往哪个方向加权。');
        return;
      }
      setDraft(draft.filter((id) => id !== tagId));
      return;
    }
    if (draft.length >= 4) {
      setNotice('最多同时保留 4 个标签，先移除一个再加。');
      return;
    }
    setDraft([...draft, tagId]);
  };

  const restoreSuggestions = () => {
    setDraft([...profile.suggestedTags]);
    setNotice('已恢复问卷直接给出的标签。');
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="tag-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tag-editor-title"
        aria-describedby="tag-editor-desc"
      >
        <div className="tag-modal-head">
          <div>
            <span className="eyebrow">EDIT PROFILE</span>
            <h2 id="tag-editor-title">调整作战标签</h2>
            <p id="tag-editor-desc">
              标签决定改枪时优先加权的属性。最多保留 4 个，第一个标签会作为主标签展示。
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="关闭标签编辑器"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="tag-modal-meta">
          <span>
            已选 <b>{draft.length}</b> / 4
          </span>
          <span>修改会立刻影响三档方案</span>
        </div>

        <div className="tag-options">
          {TAG_DEFINITIONS.map((tag) => {
            const selected = draft.includes(tag.id);
            const suggested = profile.suggestedTags.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                className={`tag-option${selected ? ' selected' : ''}`}
                aria-pressed={selected}
                onClick={() => toggle(tag.id)}
              >
                <span className="tag-option-icon">
                  <TagIcon tagId={tag.id} size={19} />
                </span>
                <span className="tag-option-copy">
                  <span className="tag-option-name">
                    {tag.label}
                    {suggested && <em>问卷推荐</em>}
                  </span>
                  <span className="tag-option-desc">{tag.description}</span>
                </span>
                <span className="tag-option-check" aria-hidden="true">
                  {selected && <Check size={15} strokeWidth={2.4} />}
                </span>
              </button>
            );
          })}
        </div>

        {notice && (
          <p className="tag-modal-notice" role="alert">
            {notice}
          </p>
        )}

        <div className="tag-modal-foot">
          <button type="button" className="btn btn-ghost btn-small" onClick={restoreSuggestions}>
            <RotateCcw size={15} aria-hidden="true" />
            恢复问卷推荐
          </button>
          <div className="tag-modal-actions">
            <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary btn-small"
              onClick={() => onSave(draft)}
              disabled={draft.length === 0}
            >
              保存标签
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

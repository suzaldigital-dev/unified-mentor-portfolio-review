import { useState } from 'react';
import { api } from './api.js';
import { Field, Icon, Modal, cx, useToast } from './ui.jsx';

export const ALERT_PRESETS = [
  {
    key: 'selected',
    label: 'Project selected',
    icon: 'check',
    title: 'Your project has been selected',
    message: 'Congratulations! Your project has been selected. Keep an eye on your dashboard for the next steps.',
  },
  {
    key: 'enhancement',
    label: 'Needs enhancement',
    icon: 'edit',
    title: 'Enhancement needed on your project',
    message: 'Your project needs a few enhancements before it is ready. Review the feedback and update your case study.',
  },
  {
    key: 'general',
    label: 'General update',
    icon: 'message',
    title: 'New update from your mentor',
    message: 'You have a new update from your mentor. Check your review requests for details.',
  },
];

export const ALERT_TYPE_META = {
  selected: { label: 'Project selected', tone: 'success', icon: 'check' },
  enhancement: { label: 'Needs enhancement', tone: 'warn', icon: 'edit' },
  general: { label: 'General update', tone: 'coral', icon: 'message' },
};

export function SendAlertModal({ student, requestId = null, initialType = 'selected', onClose, onSent }) {
  const toast = useToast();
  const first = ALERT_PRESETS.find((p) => p.key === initialType) || ALERT_PRESETS[0];
  const [type, setType] = useState(first.key);
  const [title, setTitle] = useState(first.title);
  const [message, setMessage] = useState(first.message);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [saving, setSaving] = useState(false);

  const chooseType = (preset) => {
    setType(preset.key);
    setTitle(preset.title);
    setMessage(preset.message);
    setErrors({});
    setGeneral('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setGeneral('');
    try {
      const body = { studentId: student.id, type, title, message };
      if (requestId) body.requestId = Number(requestId);
      const res = await api('/alerts', { method: 'POST', body });
      toast.push(`Alert sent to ${student.name}.`);
      onSent?.(res.alert);
      onClose();
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setGeneral(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Send an alert to ${student.name}`}
      eyebrow={requestId ? `About review request #${requestId}` : 'Student notification'}
      size="md"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="send-alert-form" className="btn btn-primary" disabled={saving}>
            <Icon name="send" size={15} /> {saving ? 'Sending…' : 'Send alert'}
          </button>
        </>
      }
    >
      <form id="send-alert-form" onSubmit={submit} className="form-stack" noValidate>
        {general && <span className="field-error" role="alert">{general}</span>}
        <Field label="Alert type" error={errors.type} required>
          <div className="alert-preset-row" role="radiogroup" aria-label="Alert type">
            {ALERT_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                role="radio"
                aria-checked={type === p.key}
                className={cx('alert-preset', type === p.key && 'active')}
                onClick={() => chooseType(p)}
              >
                <Icon name={p.icon} size={15} /> {p.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Title" htmlFor="alert-title" error={errors.title} required>
          <input id="alert-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Your project has been selected" />
        </Field>
        <Field label="Message" htmlFor="alert-message" error={errors.message} hint="The student sees this immediately on their dashboard." required>
          <textarea id="alert-message" rows="4" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Share the next step: what was selected, or which enhancements are needed." />
        </Field>
      </form>
    </Modal>
  );
}

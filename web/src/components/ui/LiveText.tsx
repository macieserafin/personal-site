'use client';

import { Fragment } from 'react';
import { useLive } from '@/components/os/LiveDataProvider';
import { useToday } from '@/components/os/useToday';
import { LiveNumber } from '@/components/ui/LiveNumber';
import { DATES, FIELDS, TOKEN, type DateField, type LiveField } from '@/lib/live/fields';
import type { SourceKey } from '@/lib/live/sources';

function DateValue({ name }: { name: DateField }) {
  return <>{DATES[name](useToday())}</>;
}

function Field({ name }: { name: LiveField }) {
  const [key, pick] = FIELDS[name] as [SourceKey, (v: unknown) => number | undefined];
  const value = pick(useLive(key).value);
  return <LiveNumber as="span" value={value} />;
}

/** Renders a content string, replacing `{{hf.backendTests}}`-style tokens with live, rolling numbers (and `{{year}}`-style ones with today's values). */
export function LiveText({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 && part in FIELDS ? (
          <Field key={i} name={part as LiveField} />
        ) : i % 2 && part in DATES ? (
          <DateValue key={i} name={part as DateField} />
        ) : (
          <Fragment key={i}>{i % 2 ? `{{${part}}}` : part}</Fragment>
        ),
      )}
    </>
  );
}

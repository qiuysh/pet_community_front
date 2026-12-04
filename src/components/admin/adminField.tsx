/**
 * 后台表单控件：直接转发社区 components/ui（HeroUI），仅指定 tone="secondary"。
 * 聚焦边框 / 环、校验失败反馈均由控件本身提供，bridge 层不叠任何 focus 边框或报错样式。
 */
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { DateTimePicker, FieldLabel, Input, Select, Textarea } from '../ui';
import type { DateTimePickerGranularity } from '../ui';
import { adminUi } from '../../styles/adminUi';

function joinClass(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export interface AdminLabelProps {
  htmlFor?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function AdminLabel({ htmlFor, required, children, className = '' }: AdminLabelProps) {
  return (
    <FieldLabel
      htmlFor={htmlFor}
      required={required}
      className={joinClass(adminUi.label, 'mb-0', className)}
    >
      {children}
    </FieldLabel>
  );
}

export interface AdminInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  invalid?: boolean;
  /** 文本类 type；日期时间请用 AdminDateTime */
  type?: Exclude<InputHTMLAttributes<HTMLInputElement>['type'], 'datetime-local' | 'date' | 'time'>;
}

export function AdminInput({ invalid = false, className = '', type = 'text', ...rest }: AdminInputProps) {
  return (
    <Input
      type={type}
      tone="secondary"
      invalid={invalid}
      className={className}
      {...rest}
    />
  );
}

export interface AdminSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function AdminSelect({ invalid = false, className = '', children, ...rest }: AdminSelectProps) {
  return (
    <Select invalid={invalid} tone="secondary" className={className} {...rest}>
      {children}
    </Select>
  );
}

export interface AdminDateTimeProps {
  id?: string;
  value?: string;
  onChange?: (value: string) => void;
  granularity?: DateTimePickerGranularity;
  size?: 'md' | 'sm';
  /** 去掉自身边框，嵌入组合控件时使用 */
  bare?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  groupClassName?: string;
  'aria-label'?: string;
}

/** 后台日期/时间：HeroUI DatePicker，禁止原生 datetime-local */
export function AdminDateTime({
  id,
  value = '',
  onChange,
  granularity = 'minute',
  size = 'md',
  bare = false,
  invalid = false,
  disabled = false,
  className = '',
  groupClassName = '',
  'aria-label': ariaLabel,
}: AdminDateTimeProps) {
  return (
    <DateTimePicker
      id={id}
      value={value}
      onChange={onChange}
      granularity={granularity}
      tone="secondary"
      size={size}
      bare={bare}
      invalid={invalid}
      disabled={disabled}
      className={className}
      groupClassName={groupClassName}
      aria-label={ariaLabel}
    />
  );
}

export interface AdminTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function AdminTextarea({ invalid = false, className = '', ...rest }: AdminTextareaProps) {
  return (
    <Textarea
      tone="secondary"
      invalid={invalid}
      // min-h 仅为布局尺寸（底层 controlExtra 带 h-10，会压住 rows）；非 focus / 报错样式
      className={joinClass('min-h-[6rem]', className)}
      {...rest}
    />
  );
}

export interface AdminHintProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

export function AdminHint({ id, children, className = '' }: AdminHintProps) {
  return (
    <p id={id} className={joinClass(adminUi.hint, className)}>
      {children}
    </p>
  );
}

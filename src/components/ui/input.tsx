import type {
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ChangeEvent,
} from 'react';
import { Children, isValidElement, useMemo } from 'react';
import { Input as HeroInput } from '@heroui/react/input';
import { Label as HeroLabel } from '@heroui/react/label';
import { ListBox } from '@heroui/react/list-box';
import { Select as HeroSelect } from '@heroui/react/select';
import { TextArea as HeroTextArea } from '@heroui/react/textarea';

function joinClass(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(' ');
}

interface ParsedOption {
  value: string;
  label: ReactNode;
  textValue: string;
  disabled?: boolean;
}

function optionText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(optionText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return optionText(node.props.children);
  return '';
}

/** 从原生 <option> children 解析，兼容现有页面写法 */
function parseSelectOptions(children: ReactNode): ParsedOption[] {
  const options: ParsedOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>;
    if (el.type !== 'option') return;
    const value = el.props.value == null ? '' : String(el.props.value);
    const label = el.props.children;
    options.push({
      value,
      label,
      textValue: optionText(label) || value,
      disabled: el.props.disabled,
    });
  });
  return options;
}

const controlExtra =
  'h-10 min-h-10 rounded-sm border border-border bg-white text-sm text-brown ' +
  'placeholder:text-brown-muted shadow-none focus-visible:ring-2';

/** 输入类控件聚焦色：社区蜜桃 / 后台青竹，单一来源避免多色叠加 */
const controlFocusTone: Record<'primary' | 'secondary', string> = {
  primary: 'focus-visible:border-primary-text focus-visible:ring-primary/20',
  // 全局 :focus-visible outline 由 .admin-scope 作用域统一关闭，控件不再叠 outline-none 补丁
  secondary: 'focus-visible:border-secondary-dark focus-visible:ring-secondary-dark/30',
};

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  invalid?: boolean;
  /** 聚焦色：社区默认蜜桃；后台表单传 secondary */
  tone?: 'primary' | 'secondary';
}

export function Input({
  invalid = false,
  className = '',
  tone = 'primary',
  type = 'text',
  disabled,
  onChange,
  ...rest
}: InputProps) {
  if (type === 'datetime-local' || type === 'date' || type === 'time') {
    throw new Error(
      `Input 不支持 type="${type}"，请使用 components/ui 的 DateTimePicker（或 AdminDateTime）`,
    );
  }

  return (
    <HeroInput
      type={type}
      fullWidth
      disabled={disabled}
      aria-invalid={invalid || undefined}
      data-invalid={invalid || undefined}
      className={joinClass(controlExtra, controlFocusTone[tone], invalid && 'border-2 border-error motion-shake', className)}
      onChange={onChange as ((e: ChangeEvent<HTMLInputElement>) => void) | undefined}
      {...rest}
    />
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** 聚焦色：社区默认蜜桃；后台表单传 secondary */
  tone?: 'primary' | 'secondary';
}

export function Textarea({
  invalid = false,
  className = '',
  tone = 'primary',
  disabled,
  onChange,
  ...rest
}: TextareaProps) {
  return (
    <HeroTextArea
      fullWidth
      disabled={disabled}
      aria-invalid={invalid || undefined}
      data-invalid={invalid || undefined}
      className={joinClass(controlExtra, controlFocusTone[tone], 'resize-none', invalid && 'border-2 border-error motion-shake', className)}
      onChange={onChange as ((e: ChangeEvent<HTMLTextAreaElement>) => void) | undefined}
      {...rest}
    />
  );
}

/**
 * HeroUI Select；对外仍可写 <option>，内部转 ListBox。
 * onChange 保持 ChangeEvent 形态（e.target.value），兼容现有表单。
 */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  invalid?: boolean;
  /** 社区默认 primary；后台表单可用 secondary */
  tone?: 'primary' | 'secondary';
}

const selectToneHover: Record<'primary' | 'secondary', string> = {
  primary:
    'hover:border-primary-text/40 data-[focus-visible=true]:border-primary-text data-[focus-visible=true]:ring-primary/40',
  secondary:
    'hover:border-secondary/40 data-[focus-visible=true]:border-secondary-dark data-[focus-visible=true]:ring-secondary-dark/30',
};

/** 下拉弹层内聚焦环跟随 tone：社区蜜桃 / 后台青竹 */
const selectListFocus: Record<'primary' | 'secondary', string> = {
  primary: 'focus-visible:ring-primary/20',
  secondary: 'focus-visible:ring-secondary-dark/30',
};
const selectItemFocus: Record<'primary' | 'secondary', string> = {
  primary: 'data-[focused=true]:ring-primary/20',
  secondary: 'data-[focused=true]:ring-secondary-dark/30',
};

const selectItemSelected: Record<'primary' | 'secondary', string> = {
  primary: 'data-[selected=true]:bg-primary-soft data-[selected=true]:text-primary-text',
  secondary: 'data-[selected=true]:bg-secondary-soft data-[selected=true]:text-secondary-dark',
};

/** 校验失败态：前后台统一 2px 红边 + 抖动；后台不叠红环（与青竹焦点环冲突），前台保留红环反馈 */
const selectInvalidTone: Record<'primary' | 'secondary', string> = {
  primary: 'border-2 border-error data-[focus-visible=true]:ring-error/20 data-[focus-visible=true]:border-error',
  secondary: 'border-2 border-error',
};

/** HeroUI ListBox 不允许空 id；空 option 映射为哨兵 */
const EMPTY_OPTION_ID = '__empty__';

function toSelectKey(raw: string | number | readonly string[] | undefined): string | undefined {
  if (raw == null) return undefined;
  const s = String(Array.isArray(raw) ? raw[0] : raw);
  return s === '' ? EMPTY_OPTION_ID : s;
}

function fromSelectKey(key: string | number | null): string {
  if (key == null) return '';
  const s = String(key);
  return s === EMPTY_OPTION_ID ? '' : s;
}

export function Select({
  invalid = false,
  className = '',
  children,
  value,
  defaultValue,
  onChange,
  disabled,
  name,
  id,
  tone = 'primary',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
}: SelectProps) {
  const options = useMemo(() => parseSelectOptions(children), [children]);

  // 外部 FieldLabel 用 htmlFor 关联 Trigger，但 React Aria 还需 aria-labelledby
  // 才能认定「有可见 label」；FieldLabel 会为 htmlFor 生成 `${htmlFor}-label` 的 id。
  const resolvedLabelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : id ? `${id}-label` : undefined);

  const emitChange = (next: string) => {
    if (!onChange) return;
    onChange({
      target: { value: next, name: name ?? '' },
      currentTarget: { value: next, name: name ?? '' },
    } as ChangeEvent<HTMLSelectElement>);
  };

  const selectedKey = toSelectKey(value);
  const defaultKey = toSelectKey(defaultValue);

  return (
    <HeroSelect
      fullWidth
      name={name}
      value={selectedKey}
      defaultValue={value === undefined ? defaultKey : undefined}
      onChange={(key) => emitChange(fromSelectKey(key as string | number | null))}
      isDisabled={disabled}
      aria-label={ariaLabel}
      aria-labelledby={resolvedLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={invalid || undefined}
      data-invalid={invalid || undefined}
      className={joinClass('w-full min-w-0', className)}
    >
      <HeroSelect.Trigger
        id={id}
        className={joinClass(
          'w-full h-10 min-h-10 px-3 border border-border rounded-sm text-sm text-brown bg-white',
          'inline-flex items-center justify-between gap-2 transition-colors shadow-none',
          'data-[focus-visible=true]:outline-none data-[focus-visible=true]:ring-2',
          'disabled:bg-muted disabled:text-brown-muted disabled:cursor-not-allowed',
          selectToneHover[tone],
          invalid && selectInvalidTone[tone],
          invalid && 'motion-shake',
        )}
      >
        <HeroSelect.Value className="truncate text-left flex-1 min-w-0" />
        <HeroSelect.Indicator className="shrink-0 text-brown-muted" />
      </HeroSelect.Trigger>
      <HeroSelect.Popover
        className={joinClass(
          'rounded-sm border border-border-light bg-white shadow-hover z-50',
          // 下拉弹层 portal 到 body，跳出外层 .admin-scope；后台弹层自带作用域兜底，
          // 避免内部控件回退到蜜桃焦点环（前台不加，保持原样）。
          tone === 'secondary' ? 'admin-scope' : '',
        )}
      >
        <ListBox className={joinClass('max-h-60 overflow-auto p-1 outline-none focus-visible:ring-2', selectListFocus[tone])}>
          {options.map((opt) => {
            const itemId = opt.value === '' ? EMPTY_OPTION_ID : opt.value;
            return (
              <ListBox.Item
                key={itemId}
                id={itemId}
                textValue={opt.textValue || ' '}
                isDisabled={opt.disabled}
                className={joinClass(
                  'cursor-pointer rounded-sm px-3 py-2 text-sm text-brown-secondary outline-none data-[focused=true]:bg-soft data-[focused=true]:ring-2',
                  selectItemFocus[tone],
                  selectItemSelected[tone],
                )}
              >
                {opt.label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            );
          })}
        </ListBox>
      </HeroSelect.Popover>
    </HeroSelect>
  );
}

export interface FieldLabelProps {
  htmlFor?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export interface FieldErrorProps {
  id?: string;
  children?: ReactNode;
}

/** 字段级内联错误；role="alert" 自带 aria-live 播报 */
export function FieldError({ id, children }: FieldErrorProps) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-error-text">
      {children}
    </p>
  );
}

export function FieldLabel({ htmlFor, required, children, className = '' }: FieldLabelProps) {
  return (
    <HeroLabel
      htmlFor={htmlFor}
      id={htmlFor ? `${htmlFor}-label` : undefined}
      className={joinClass('block text-sm font-medium text-brown-secondary mb-1', className)}
    >
      {children}
      {required ? <span className="text-error-text ml-0.5">*</span> : null}
    </HeroLabel>
  );
}

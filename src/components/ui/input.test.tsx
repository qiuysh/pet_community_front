import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FieldLabel, Input, Select, Textarea } from './input';
import { Switch } from './switch';
import { DateTimePicker } from './dateTimePicker';

describe('Input', () => {
  it('renders and accepts input', () => {
    const onChange = vi.fn();
    render(<Input placeholder="昵称" onChange={onChange} aria-label="昵称" />);
    const el = screen.getByPlaceholderText('昵称');
    fireEvent.change(el, { target: { value: '咪咪' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('marks invalid state with 2px red border and shake', () => {
    render(<Input invalid aria-label="标题" />);
    const input = screen.getByLabelText('标题');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.className).toContain('border-2');
    expect(input.className).toContain('border-error');
    expect(input.className).toContain('motion-shake');
  });
});

describe('Textarea', () => {
  it('renders multiline control', () => {
    render(<Textarea placeholder="介绍" rows={3} aria-label="介绍" />);
    expect(screen.getByPlaceholderText('介绍')).toBeInTheDocument();
  });

  it('marks invalid state with 2px red border and shake', () => {
    render(<Textarea invalid aria-label="介绍" />);
    const textarea = screen.getByLabelText('介绍');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea.className).toContain('border-2');
    expect(textarea.className).toContain('border-error');
    expect(textarea.className).toContain('motion-shake');
  });
});

describe('Select', () => {
  it('renders HeroUI select with options', () => {
    render(
      <Select aria-label="类型" defaultValue="dog">
        <option value="cat">猫</option>
        <option value="dog">狗</option>
      </Select>
    );
    expect(screen.getByRole('button', { name: /类型|狗/ })).toBeInTheDocument();
  });
});

describe('FieldLabel', () => {
  it('shows required mark', () => {
    render(<FieldLabel required>宠物名称</FieldLabel>);
    expect(screen.getByText('*')).toBeInTheDocument();
  });
});

describe('控件聚焦色 tone', () => {
  it('secondary 输入控件聚焦只用青竹，不叠蜜桃', () => {
    const { container } = render(<Input tone="secondary" aria-label="青竹输入" />);
    const cls = container.querySelector('[class*="ring-secondary-dark"]')?.className ?? '';
    expect(cls).toContain('focus-visible:ring-secondary-dark/30');
    expect(cls).not.toContain('ring-primary');
  });

  it('默认输入控件保持蜜桃聚焦色', () => {
    const { container } = render(<Input aria-label="默认输入" />);
    const cls = container.querySelector('input')?.closest('[class*="ring-primary"]')?.className
      ?? container.innerHTML;
    expect(cls).toContain('focus-visible:ring-primary/20');
    expect(cls).not.toContain('ring-secondary-dark');
  });

  it('secondary 下拉 Trigger 聚焦只用青竹', () => {
    const { container } = render(
      <Select tone="secondary" aria-label="青竹下拉">
        <option value="a">A</option>
      </Select>,
    );
    const trigger = container.querySelector('.select__trigger')?.className ?? '';
    expect(trigger).toContain('data-[focus-visible=true]:ring-secondary-dark/30');
    expect(trigger).not.toContain('ring-primary');
  });

  it('secondary 输入控件只保留自身 tone 聚焦环，不再叠 outline-none 补丁', () => {
    const { container } = render(<Input tone="secondary" aria-label="青竹输入二" />);
    const cls = container.querySelector('[class*="ring-secondary-dark"]')?.className ?? '';
    expect(cls).toContain('focus-visible:border-secondary-dark');
    expect(cls).toContain('focus-visible:ring-secondary-dark/30');
    expect(cls).not.toContain('outline-none');
  });

  it('secondary 日期控件聚焦只用青竹，默认保持蜜桃', () => {
    const sec = render(<DateTimePicker tone="secondary" aria-label="青竹日期" />).container;
    const secCls = sec.querySelector('[class*="ring-secondary-dark"]')?.className ?? '';
    expect(secCls).toContain('data-[focus-within=true]:ring-secondary-dark/30');
    expect(secCls).not.toContain('ring-primary');

    const pri = render(<DateTimePicker aria-label="默认日期" />).container;
    const priCls = pri.querySelector('[class*="ring-primary"]')?.className ?? '';
    expect(priCls).toContain('data-[focus-within=true]:ring-primary/20');
    expect(priCls).not.toContain('ring-secondary-dark');
  });

  it('secondary 开关聚焦青竹，默认开关聚焦蜜桃', () => {
    const sec = render(<Switch tone="secondary" aria-label="青竹开关" />).container;
    const secCls = sec.querySelector('.switch__content')?.className ?? '';
    expect(secCls).toContain('focus-visible:ring-secondary-dark/30');
    expect(secCls).not.toContain('ring-primary');

    const pri = render(<Switch aria-label="默认开关" />).container;
    const priCls = pri.querySelector('.switch__content')?.className ?? '';
    expect(priCls).toContain('focus-visible:ring-primary/40');
    expect(priCls).not.toContain('ring-secondary-dark');
  });

  it('后台下拉弹层 portal 到 body 后自带 admin-scope', () => {
    const sec = render(
      <Select tone="secondary" aria-label="后台下拉">
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>,
    );
    fireEvent.click(sec.container.querySelector('.select__trigger')!);
    const pop = document.body.querySelector('[role="listbox"]');
    expect(pop).not.toBeNull();
    // admin-scope 挂在 portal 出去的 Popover 外层，ListBox 是其后代
    expect(pop!.closest('.admin-scope')).not.toBeNull();
    expect(pop!.className).toContain('focus-visible:ring-secondary-dark/30');
  });

  it('前台下拉弹层 portal 到 body 后不带 admin-scope（保持蜜桃）', () => {
    const pri = render(
      <Select aria-label="前台下拉">
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>,
    );
    fireEvent.click(pri.container.querySelector('.select__trigger')!);
    const popPri = document.body.querySelector('[role="listbox"]');
    expect(popPri).not.toBeNull();
    expect(popPri!.closest('.admin-scope')).toBeNull();
  });
});

describe('校验失败态红环清理', () => {
  it('后台下拉校验失败红边加粗 + 抖动、不叠红环，前台保留红环反馈', () => {
    const sec = render(
      <Select tone="secondary" invalid aria-label="后台校验下拉">
        <option value="a">A</option>
      </Select>,
    );
    const secTrigger = sec.container.querySelector('.select__trigger')?.className ?? '';
    expect(secTrigger).toContain('border-error');
    expect(secTrigger).toContain('border-2');
    expect(secTrigger).toContain('motion-shake');
    expect(secTrigger).not.toContain('ring-error');

    const pri = render(
      <Select invalid aria-label="前台校验下拉">
        <option value="a">A</option>
      </Select>,
    );
    const priTrigger = pri.container.querySelector('.select__trigger')?.className ?? '';
    expect(priTrigger).toContain('ring-error/20');
    expect(priTrigger).toContain('border-2');
    expect(priTrigger).toContain('motion-shake');
  });

  it('后台日期控件校验失败红边加粗 + 抖动、不叠红环，前台保留红环反馈', () => {
    const sec = render(<DateTimePicker tone="secondary" invalid aria-label="后台校验日期" />);
    expect(sec.container.innerHTML).toContain('border-error');
    expect(sec.container.innerHTML).toContain('border-2');
    expect(sec.container.innerHTML).toContain('motion-shake');
    expect(sec.container.innerHTML).not.toContain('ring-error');

    const pri = render(<DateTimePicker invalid aria-label="前台校验日期" />);
    expect(pri.container.innerHTML).toContain('ring-error/20');
    expect(pri.container.innerHTML).toContain('border-2');
    expect(pri.container.innerHTML).toContain('motion-shake');
  });
});

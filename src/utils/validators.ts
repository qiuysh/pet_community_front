// front/src/utils/validators.ts

export interface ValidationRule {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    validator?: (value: any) => boolean | string;
    message?: string;
}

export interface ValidationRules {
    [key: string]: ValidationRule[];
}

export const validators = {
    required: (message: string = 'This field is required') => ({
        validator: (value: any) => {
            if (typeof value === 'string') {
                return value.trim().length > 0;
            }
            return value !== null && value !== undefined;
        },
        message,
    }),

    minLength: (length: number, message?: string) => ({
        validator: (value: string) => value.length >= length,
        message: message || `Minimum length is ${length} characters`,
    }),

    maxLength: (length: number, message?: string) => ({
        validator: (value: string) => value.length <= length,
        message: message || `Maximum length is ${length} characters`,
    }),

    pattern: (regex: RegExp, message: string) => ({
        validator: (value: string) => regex.test(value),
        message,
    }),

    email: (message: string = 'Invalid email format') => ({
        validator: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message,
    }),

    phone: (message: string = 'Invalid phone number') => ({
        validator: (value: string) => /^1[3-9]\d{9}$/.test(value),
        message,
    }),

    password: (message: string = '密码需包含大小写字母和数字') => ({
        validator: (value: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,}$/.test(value),
        message,
    }),

    passwordStrong: (message: string = '密码需包含大小写字母和数字') => ({
        validator: (value: string) => {
            const hasLower = /[a-z]/.test(value);
            const hasUpper = /[A-Z]/.test(value);
            const hasNumber = /\d/.test(value);
            return hasLower && hasUpper && hasNumber;
        },
        message,
    }),

    message: (message: string = '消息长度应在 1-500 字符之间') => ({
        validator: (value: string) => value.length >= 1 && value.length <= 500,
        message,
    }),

    searchKeyword: (message: string = '搜索关键词长度应在 1-50 字符之间') => ({
        validator: (value: string) => value.length >= 1 && value.length <= 50,
        message,
    }),

    nickname: (message: string = '昵称长度应在 1-20 字符之间') => ({
        validator: (value: string) => value.length >= 1 && value.length <= 20,
        message,
    }),

    signature: (message: string = '个性签名不能超过 100 字符') => ({
        validator: (value: string) => value.length <= 100,
        message,
    }),

    activityTitle: (message: string = '活动标题长度应在 1-50 字符之间') => ({
        validator: (value: string) => value.length >= 1 && value.length <= 50,
        message,
    }),

    /** URL 格式（仅 http/https）；空值放行，必填由 validators.required 负责 */
    url: (message: string = '请输入有效的 URL') => ({
        validator: (value: string) => {
            if (!value) return true;
            try {
                const parsed = new URL(value);
                return parsed.protocol === 'http:' || parsed.protocol === 'https:';
            } catch {
                return false;
            }
        },
        message,
    }),

    /** 数字范围（含端点）；空值放行，由调用方决定必填 */
    integerRange: (min: number, max: number, message?: string) => ({
        validator: (value: string | number) => {
            if (value === '' || value === null || value === undefined) return true;
            const num = typeof value === 'number' ? value : Number(value);
            return Number.isInteger(num) && num >= min && num <= max;
        },
        message: message || `请输入 ${min} 到 ${max} 之间的整数`,
    }),

    /** 时间必须晚于当前时刻；空值放行，用于可选的定时字段 */
    futureDateTime: (message: string = '时间必须晚于当前时间') => ({
        validator: (value: string) => {
            if (!value) return true;
            const timestamp = new Date(value).getTime();
            return !Number.isNaN(timestamp) && timestamp > Date.now();
        },
        message,
    }),
};

/** 活动表单数据（创建与编辑共用） */
export interface ActivityFormData {
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    maxParticipants: string;
    maxSubmissions: string;
    votesPerDay: string;
}

/** 活动表单长度上限（由 constants/activity 提供，避免工具类依赖业务常量） */
export interface ActivityFormLimits {
    titleMax: number;
    descriptionMax: number;
}

/** 活动创建/编辑统一校验规则，避免两页漂移 */
export const validateActivityForm = (
    data: ActivityFormData,
    limits: ActivityFormLimits,
): Record<string, string> => {
    const errors = validateForm(data, {
        title: [validators.required('请填写活动标题'), validators.maxLength(limits.titleMax, `活动标题最多${limits.titleMax}个字符`)],
        description: [validators.required('请填写活动描述'), validators.maxLength(limits.descriptionMax, `活动描述最多${limits.descriptionMax}个字符`)],
        startTime: [validators.required('请选择活动开始时间')],
        endTime: [validators.required('请选择活动结束时间')],
        maxParticipants: [validators.integerRange(0, 100000, '最大参与人数需为 0 到 100000 的整数')],
        votesPerDay: [validators.integerRange(1, 50, '每人每日票数需为 1 到 50 的整数')],
        maxSubmissions: [validators.integerRange(1, 10, '每人作品上限需为 1 到 10 的整数')],
    });
    if (data.startTime && data.endTime) {
        const rangeError = validateTimeRange(data.startTime, data.endTime);
        if (rangeError) {
            errors.endTime = rangeError;
        }
    }
    return errors;
};

/** 仅校验结束晚于开始（不含时长上限），供公告等无时长限制的表单复用 */
export const validateTimeOrder = (startTime: string, endTime: string): string | null => {
    if (!startTime || !endTime) return null;
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return '时间格式无效';
    }

    if (start >= end) {
        return '结束时间必须晚于开始时间';
    }

    return null;
};

export const validateTimeRange = (startTime: string, endTime: string): string | null => {
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return '活动时间格式无效';
    }

    if (start >= end) {
        return '结束时间必须晚于开始时间';
    }

    const diffDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 30) {
        return '活动时长不能超过 30 天';
    }

    return null;
};

export const validate = (value: any, rules: ValidationRule[]): string | null => {
    for (const rule of rules) {
        if (rule.required) {
            if (typeof value === 'string' && !value.trim()) {
                return rule.message || 'This field is required';
            }
            if (value === null || value === undefined) {
                return rule.message || 'This field is required';
            }
        }

        if (value && typeof value === 'string') {
            if (rule.minLength && value.length < rule.minLength) {
                return rule.message || `Minimum length is ${rule.minLength} characters`;
            }

            if (rule.maxLength && value.length > rule.maxLength) {
                return rule.message || `Maximum length is ${rule.maxLength} characters`;
            }

            if (rule.pattern && !rule.pattern.test(value)) {
                return rule.message || 'Invalid format';
            }
        }

        if (rule.validator) {
            const result = rule.validator(value);
            if (result === false) {
                return rule.message || 'Validation failed';
            }
            if (typeof result === 'string') {
                return result;
            }
        }
    }

    return null;
};

export const validateForm = (data: Record<string, any>, rules: ValidationRules): Record<string, string> => {
    const errors: Record<string, string> = {};

    for (const field in rules) {
        const fieldRules = rules[field];
        const error = validate(data[field], fieldRules);
        if (error) {
            errors[field] = error;
        }
    }

    return errors;
};

export const isValidForm = (errors: Record<string, string>): boolean => {
    return Object.keys(errors).length === 0;
};
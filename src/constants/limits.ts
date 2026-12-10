/**
 * 前后端共享限额常量（单一真相源）
 *
 * 这些值必须与后端 utils/upload_limit.go、service/* 中的校验保持一致。
 * 改动本文件后须同步后端，server/tests/front_limits_contract_test.go 会自动比对拦截漂移。
 */

/** 头像/海报/私信图片上限（后端 scene=avatar|poster|message → utils.MaxAvatarBytes） */
export const MAX_AVATAR_IMAGE_BYTES = 2 * 1024 * 1024;

/** 动态配图/相册/领养/走失图片上限（后端 scene=post|album|adopt → utils.MaxPostImageBytes） */
export const MAX_POST_IMAGE_BYTES = 5 * 1024 * 1024;

/** 视频上限（后端 utils.MaxVideoBytes） */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** 私信语音上限（后端 utils.MaxVoiceBytes） */
export const MAX_VOICE_BYTES = 10 * 1024 * 1024;

/** 私信语音时长上限，秒（后端 utils.VoiceDurationLimitSec） */
export const MAX_VOICE_DURATION_SEC = 60;

/** 相册视频时长上限，秒（后端 utils.VideoDurationLimitSec） */
export const MAX_ALBUM_VIDEO_DURATION_SEC = 60;

/** 私信正文长度上限，字符（后端 service.MaxMessageContentRunes） */
export const MAX_MESSAGE_TEXT_RUNES = 500;

/** 私信撤回窗口，毫秒（后端 service/social_service.go） */
export const MESSAGE_RECALL_WINDOW_MS = 2 * 60 * 1000;

/** 定时发布最大天数（后端 service/post_service.go） */
export const MAX_SCHEDULE_DAYS = 7;

/** 批量上传图片张数上限 */
export const MAX_IMAGE_BATCH = 9;

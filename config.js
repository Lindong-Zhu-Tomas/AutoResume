// 配置文件

// SMTP服务器配置
const SMTP_CONFIG = {
    host: '', // SMTP服务器地址，如 smtp.qq.com
    port: 465, // SMTP端口，一般为465（SSL）或587（TLS）
    user: '', // 发件人邮箱
    pass: '', // 邮箱授权码，不是登录密码
    secure: true // 是否使用SSL，一般为true
};

// 邮件模板
const EMAIL_TEMPLATE = {
    subject: '简历投递', // 邮件主题
    body: '您好！\n\n我是{name}，看到贵公司正在招聘{position}职位，特此投递简历。\n\n期待您的回复！\n\n此致\n敬礼'
};

// 允许的文件类型
const ALLOWED_FILE_TYPES = ['.pdf', '.docx'];

// 文件大小限制（20MB）
const MAX_FILE_SIZE = 20 * 1024 * 1024;
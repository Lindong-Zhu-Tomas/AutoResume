// SMTP邮件发送功能

/**
 * 发送邮件
 * @param {string} recipientEmail - 收件人邮箱
 * @param {File} attachment - 附件文件
 * @param {string} greeting - 招呼语（可选）
 * @returns {Promise} - 返回发送结果
 */
async function sendEmail(recipientEmail, attachment, greeting = '') {
    try {
        // 检查是否配置了SMTP信息
        if (!SMTP_CONFIG.host || !SMTP_CONFIG.port || !SMTP_CONFIG.user || !SMTP_CONFIG.pass) {
            throw new Error('请在config.js中配置SMTP服务器信息');
        }
        
        // 检查浏览器是否支持Fetch API
        if (!window.fetch) {
            throw new Error('浏览器不支持Fetch API，请使用现代浏览器');
        }
        
        // 构建邮件内容
        const emailContent = {
            to: recipientEmail,
            subject: EMAIL_TEMPLATE.subject,
            text: greeting.trim() || EMAIL_TEMPLATE.body,
            attachments: [
                {
                    filename: attachment.name,
                    content: await fileToBase64(attachment),
                    encoding: 'base64'
                }
            ]
        };
        
        // 注意：由于浏览器的安全限制，直接在前端使用SMTP协议发送邮件是不可行的
        // 这里提供两种解决方案：
        
        // 方案1：使用后端API发送邮件（推荐）
        // 如果你有后端服务，请取消下面的注释，并修改API地址
        /*
        const response = await fetch('https://your-backend-api.com/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                emailContent,
                smtpConfig: SMTP_CONFIG
            })
        });
        
        if (!response.ok) {
            throw new Error('后端API请求失败');
        }
        
        const result = await response.json();
        return result;
        */
        
        // 方案2：使用Web Email API（实验性，仅部分浏览器支持）
        if (window.navigator && window.navigator.email) {
            return await window.navigator.email.send(emailContent);
        }
        
        // 方案3：提示用户配置后端服务
        throw new Error('前端无法直接发送邮件，请配置后端服务或使用第三方邮件服务');
        
    } catch (error) {
        console.error('发送邮件失败:', error);
        throw error;
    }
}

/**
 * 将文件转换为Base64编码
 * @param {File} file - 文件对象
 * @returns {Promise<string>} - 返回Base64编码的字符串
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // 移除Data URL前缀，只返回Base64编码
            const base64String = reader.result.split(',')[1];
            resolve(base64String);
        };
        reader.onerror = error => {
            reject(new Error('文件读取失败'));
        };
    });
}

/**
 * 生成邮件边界
 * @returns {string} - 返回邮件边界
 */
function generateBoundary() {
    return '----=_Part_' + Math.random().toString(36).substring(2, 15);
}

/**
 * 构建邮件头
 * @param {string} to - 收件人
 * @param {string} subject - 主题
 * @param {string} boundary - 邮件边界
 * @returns {string} - 返回邮件头
 */
function buildEmailHeader(to, subject, boundary) {
    return `From: ${SMTP_CONFIG.user}\r\n` +
           `To: ${to}\r\n` +
           `Subject: ${subject}\r\n` +
           `MIME-Version: 1.0\r\n` +
           `Content-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n`;
}

/**
 * 构建邮件正文
 * @param {string} body - 邮件正文
 * @param {string} boundary - 邮件边界
 * @returns {string} - 返回邮件正文
 */
function buildEmailBody(body, boundary) {
    return `--${boundary}\r\n` +
           `Content-Type: text/plain; charset="UTF-8"\r\n` +
           `Content-Transfer-Encoding: 7bit\r\n\r\n` +
           `${body}\r\n\r\n`;
}

/**
 * 构建邮件附件
 * @param {File} file - 附件文件
 * @param {string} boundary - 邮件边界
 * @returns {Promise<string>} - 返回邮件附件
 */
async function buildEmailAttachment(file, boundary) {
    const base64Content = await fileToBase64(file);
    const contentType = file.type || 'application/octet-stream';
    
    return `--${boundary}\r\n` +
           `Content-Type: ${contentType}; name="${file.name}"\r\n` +
           `Content-Disposition: attachment; filename="${file.name}"\r\n` +
           `Content-Transfer-Encoding: base64\r\n\r\n` +
           `${base64Content}\r\n\r\n` +
           `--${boundary}--`;
}
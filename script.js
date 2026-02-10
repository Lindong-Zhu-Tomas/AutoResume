// 表单验证和提交处理

// DOM元素
const emailForm = document.getElementById('emailForm');
const recipientEmail = document.getElementById('recipientEmail');
const recipientEmailError = document.getElementById('recipientEmailError');
const greetingText = document.getElementById('greetingText');
const resumeAttachment = document.getElementById('resumeAttachment');
const resumeAttachmentError = document.getElementById('resumeAttachmentError');
const fileInfo = document.getElementById('fileInfo');
const sendEmailBtn = document.getElementById('sendEmailBtn');
const toast = document.getElementById('toast');

// 表单提交事件
emailForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // 验证表单
    if (!validateForm()) {
        return;
    }
    
    // 禁用发送按钮
    sendEmailBtn.disabled = true;
    sendEmailBtn.textContent = '发送中...';
    
    try {
        // 获取表单数据
        const formData = new FormData();
        formData.append('recipientEmail', recipientEmail.value);
        formData.append('resumeAttachment', resumeAttachment.files[0]);
        
        // 发送邮件
        const result = await sendEmail(
            recipientEmail.value,
            resumeAttachment.files[0],
            greetingText.value
        );
        
        // 显示成功提示
        showToast('邮件发送成功！', 'success');
        
        // 重置表单
        emailForm.reset();
        fileInfo.textContent = '';
        
    } catch (error) {
        // 显示错误提示
        showToast(`发送失败：${error.message}`, 'error');
    } finally {
        // 恢复发送按钮
        sendEmailBtn.disabled = false;
        sendEmailBtn.textContent = '发送邮件';
    }
});

// 文件上传事件
resumeAttachment.addEventListener('change', () => {
    const file = resumeAttachment.files[0];
    if (file) {
        // 显示文件信息
        fileInfo.textContent = `已选择文件：${file.name} (${formatFileSize(file.size)})`;
        
        // 验证文件
        validateFile(file);
    } else {
        fileInfo.textContent = '';
        resumeAttachmentError.textContent = '';
    }
});

// 邮箱输入事件
recipientEmail.addEventListener('input', () => {
    validateEmail(recipientEmail.value);
});

// 验证表单
function validateForm() {
    const emailValid = validateEmail(recipientEmail.value);
    const fileValid = validateFile(resumeAttachment.files[0]);
    
    return emailValid && fileValid;
}

// 验证邮箱格式
function validateEmail(email) {
    if (!email) {
        recipientEmailError.textContent = '请输入收件人邮箱地址';
        return false;
    }
    
    // RFC 5322标准邮箱格式校验
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
        recipientEmailError.textContent = '请输入有效的邮箱地址格式';
        return false;
    }
    
    recipientEmailError.textContent = '';
    return true;
}

// 验证文件
function validateFile(file) {
    if (!file) {
        resumeAttachmentError.textContent = '请上传简历附件';
        return false;
    }
    
    // 验证文件格式
    const allowedTypes = ['.pdf', '.docx'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    if (!allowedTypes.includes(fileExtension)) {
        resumeAttachmentError.textContent = '仅支持PDF和DOCX格式的文件';
        return false;
    }
    
    // 验证文件大小（≤20MB）
    const maxSize = 20 * 1024 * 1024; // 20MB
    if (file.size > maxSize) {
        resumeAttachmentError.textContent = '文件大小不能超过20MB';
        return false;
    }
    
    resumeAttachmentError.textContent = '';
    return true;
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 显示Toast提示
function showToast(message, type) {
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

// 全局异常捕获
window.addEventListener('error', (e) => {
    console.error('全局错误:', e.error);
    showToast('发生未知错误，请刷新页面重试', 'error');
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('未处理的Promise拒绝:', e.reason);
    showToast('发生未知错误，请刷新页面重试', 'error');
});
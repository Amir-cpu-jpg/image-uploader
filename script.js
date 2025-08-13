// متغيرات عامة
let selectedFiles = [];
let uploadedFiles = [];

// عناصر DOM
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileList = document.getElementById('fileList');
const uploadBtn = document.getElementById('uploadBtn');
const clearBtn = document.getElementById('clearBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultsSection = document.getElementById('resultsSection');
const uploadedImages = document.getElementById('uploadedImages');
const newUploadBtn = document.getElementById('newUploadBtn');
const errorSection = document.getElementById('errorSection');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const totalFiles = document.getElementById('totalFiles');
const totalSize = document.getElementById('totalSize');

// إعدادات الرفع
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

// دالة إخفاء جميع الأقسام
function hideAllSections() {
    fileInfo.classList.add('hidden');
    progressSection.classList.add('hidden');
    resultsSection.classList.add('hidden');
    errorSection.classList.add('hidden');
}

// دالة تحديث الإحصائيات
function updateStats() {
    const fileCount = selectedFiles.length;
    const totalSizeBytes = selectedFiles.reduce((sum, file) => sum + file.size, 0);
    
    totalFiles.textContent = `${fileCount} ${fileCount === 1 ? 'ملف' : 'ملف'}`;
    totalSize.textContent = formatFileSize(totalSizeBytes);
}

// دالة تنسيق حجم الملف
function formatFileSize(bytes) {
    if (bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// دالة التحقق من صحة الملف
function validateFile(file) {
    if (!ALLOWED_TYPES.includes(file.type)) {
        return `نوع الملف غير مدعوم: ${file.name}. الأنواع المدعومة: JPEG, PNG, GIF, WebP`;
    }
    
    if (file.size > MAX_FILE_SIZE) {
        return `حجم الملف كبير جداً: ${file.name}. الحد الأقصى: ${formatFileSize(MAX_FILE_SIZE)}`;
    }
    
    return null;
}

// دالة إنشاء معاينة للصورة
function createImagePreview(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
    });
}

// دالة إضافة الملفات
async function addFiles(files) {
    const validFiles = [];
    const errors = [];
    
    for (const file of files) {
        const error = validateFile(file);
        if (error) {
            errors.push(error);
        } else {
            // تجنب الملفات المكررة
            const isDuplicate = selectedFiles.some(f => 
                f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
            );
            
            if (!isDuplicate) {
                validFiles.push(file);
            }
        }
    }
    
    if (errors.length > 0) {
        showError(errors.join('\n'));
        return;
    }
    
    selectedFiles.push(...validFiles);
    await displayFiles();
    updateStats();
    
    if (selectedFiles.length > 0) {
        hideAllSections();
        fileInfo.classList.remove('hidden');
    }
}

// دالة عرض الملفات
async function displayFiles() {
    fileList.innerHTML = '';
    
    for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        // إنشاء معاينة للصورة
        const preview = await createImagePreview(file);
        
        fileItem.innerHTML = `
            <div class="file-details">
                <img src="${preview}" alt="${file.name}" class="file-preview">
                <div>
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatFileSize(file.size)}</div>
                </div>
            </div>
            <button class="remove-btn" onclick="removeFile(${i})" title="حذف الملف">
                ✕
            </button>
        `;
        
        fileList.appendChild(fileItem);
    }
}

// دالة حذف ملف
function removeFile(index) {
    selectedFiles.splice(index, 1);
    displayFiles();
    updateStats();
    
    if (selectedFiles.length === 0) {
        hideAllSections();
    }
}

// دالة مسح جميع الملفات
function clearAllFiles() {
    selectedFiles = [];
    hideAllSections();
    updateStats();
    fileInput.value = '';
}

// دالة محاكاة رفع الملفات
async function uploadFiles() {
    if (selectedFiles.length === 0) return;
    
    hideAllSections();
    progressSection.classList.remove('hidden');
    
    uploadedFiles = [];
    
    for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const progress = ((i + 1) / selectedFiles.length) * 100;
        
        // محاكاة عملية الرفع
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        
        // إضافة الملف إلى قائمة المرفوعة
        const preview = await createImagePreview(file);
        uploadedFiles.push({
            name: file.name,
            size: file.size,
            preview: preview,
            url: preview // في التطبيق الحقيقي، هذا سيكون رابط الخادم
        });
        
        // تحديث شريط التقدم
        progressFill.style.width = progress + '%';
        progressText.textContent = Math.round(progress) + '%';
    }
    
    // عرض النتائج
    showResults();
}

// دالة عرض النتائج
function showResults() {
    hideAllSections();
    resultsSection.classList.remove('hidden');
    
    uploadedImages.innerHTML = '';
    
    uploadedFiles.forEach(file => {
        const img = document.createElement('img');
        img.src = file.preview;
        img.alt = file.name;
        img.className = 'uploaded-image';
        img.title = `${file.name} (${formatFileSize(file.size)})`;
        
        // إضافة إمكانية النقر لفتح الصورة في نافذة جديدة
        img.onclick = () => {
            const newWindow = window.open();
            newWindow.document.write(`
                <html>
                    <head><title>${file.name}</title></head>
                    <body style="margin:0; display:flex; justify-content:center; align-items:center; min-height:100vh; background:#000;">
                        <img src="${file.preview}" style="max-width:100%; max-height:100%; object-fit:contain;">
                    </body>
                </html>
            `);
        };
        
        uploadedImages.appendChild(img);
    });
    
    // إضافة إشعار نجاح
    showNotification(`تم رفع ${uploadedFiles.length} صورة بنجاح!`, 'success');
}

// دالة عرض الخطأ
function showError(message) {
    hideAllSections();
    errorMessage.textContent = message;
    errorSection.classList.remove('hidden');
}

// دالة عرض الإشعارات
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // إضافة الأنماط
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        font-weight: 600;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    // إزالة الإشعار بعد 4 ثواني
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// دالة إعادة تعيين التطبيق
function resetApp() {
    selectedFiles = [];
    uploadedFiles = [];
    hideAllSections();
    updateStats();
    fileInput.value = '';
    progressFill.style.width = '0%';
    progressText.textContent = '0%';
}

// ربط الأحداث

// رفع الملفات عند اختيارها
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        addFiles(Array.from(e.target.files));
    }
});

// السحب والإفلات
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
        addFiles(files);
    }
});

// النقر على منطقة السحب
dropZone.addEventListener('click', () => {
    fileInput.click();
});

// أزرار الإجراءات
uploadBtn.addEventListener('click', uploadFiles);
clearBtn.addEventListener('click', clearAllFiles);
newUploadBtn.addEventListener('click', resetApp);
retryBtn.addEventListener('click', () => {
    hideAllSections();
    if (selectedFiles.length > 0) {
        fileInfo.classList.remove('hidden');
    }
});

// إضافة أنماط CSS للإشعارات
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyles);

// تشغيل عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    updateStats();
    
    // إضافة معلومات إضافية للتتبع
    console.log('تطبيق رفع الصور جاهز');
    console.log('وقت التحميل:', new Date().toISOString());
    console.log('عنوان URL:', window.location.href);
    
    // رسالة ترحيب
    setTimeout(() => {
        showNotification('مرحباً! يمكنك الآن اختيار الصور لرفعها', 'info');
    }, 1000);
});

// منع السحب والإفلات على الصفحة بأكملها
document.addEventListener('dragover', (e) => {
    e.preventDefault();
});

document.addEventListener('drop', (e) => {
    e.preventDefault();
});

// دالة نسخ رابط الصورة (للاستخدام المستقبلي)
function copyImageUrl(url) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
            showNotification('تم نسخ رابط الصورة!', 'success');
        }).catch(() => {
            fallbackCopyTextToClipboard(url);
        });
    } else {
        fallbackCopyTextToClipboard(url);
    }
}

// دالة نسخ احتياطية
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showNotification('تم نسخ الرابط!', 'success');
        } else {
            showNotification('فشل في نسخ الرابط', 'error');
        }
    } catch (err) {
        showNotification('فشل في نسخ الرابط', 'error');
    }
    
    document.body.removeChild(textArea);
}

// دالة تحميل الصورة (للاستخدام المستقبلي)
function downloadImage(url, filename) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification(`تم تحميل ${filename}`, 'success');
}


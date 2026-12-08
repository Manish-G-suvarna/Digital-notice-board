export function getAttachmentURL(notice) {
  return notice?.attachmentURL || notice?.attachmentUrl || '';
}

export function isImageAttachment(url = '', name = '', mimeType = '') {
  if (mimeType && mimeType.startsWith('image/')) return true;
  const target = `${name} ${url}`.toLowerCase();
  return /\.(png|jpe?g|webp|gif|bmp|svg)(\?|#|$)/i.test(target);
}

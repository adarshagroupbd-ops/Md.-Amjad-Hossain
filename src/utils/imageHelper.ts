// Convert English digits to Bengali numerals
export function toBengaliNumber(num: number | string): string {
  const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const formatted = typeof num === 'number' ? num.toLocaleString('en-US') : num.toString();
  
  return formatted.replace(/\d/g, (d) => bengaliDigits[parseInt(d, 10)]);
}

// Extract Google Drive File ID if a full link is provided
export function extractDriveFileId(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  
  // If it's already a simple ID (alphanumeric with - and _)
  if (!trimmed.includes('/') && !trimmed.includes('?')) {
    return trimmed;
  }
  
  // Format 1: https://drive.google.com/file/d/FILE_ID/view...
  const matchFileD = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (matchFileD && matchFileD[1]) {
    return matchFileD[1];
  }
  
  // Format 2: ?id=FILE_ID
  const matchIdParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchIdParam && matchIdParam[1]) {
    return matchIdParam[1];
  }
  
  // Format 3: /folders/FOLDER_ID or /open?id=FILE_ID
  const matchOpenId = trimmed.match(/\/open\?id=([a-zA-Z0-9_-]+)/);
  if (matchOpenId && matchOpenId[1]) {
    return matchOpenId[1];
  }
  
  return trimmed;
}

// Generate Google Drive thumbnail URL
export function getDriveImageUrl(fileIdOrUrl: string): string {
  if (!fileIdOrUrl) return '';
  
  // If it's a standard web URL (Unsplash, imgur, etc.) and not drive, return as-is
  if (fileIdOrUrl.startsWith('http://') || fileIdOrUrl.startsWith('https://')) {
    if (!fileIdOrUrl.includes('drive.google.com')) {
      return fileIdOrUrl;
    }
  }
  
  const id = extractDriveFileId(fileIdOrUrl);
  if (!id) return '';
  
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`;
}

// Generate SVG placeholder for food item
export function generatePlaceholderSvg(foodName: string): string {
  const safeName = String(foodName || 'খাবার')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#f3f4f6;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#e5e7eb;stop-opacity:1" />
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#grad)" />
    <circle cx="400" cy="220" r="80" fill="#d1d5db" opacity="0.6" />
    <text x="400" y="235" dominant-baseline="middle" text-anchor="middle" font-size="64" fill="#6b7280">🍽️</text>
    <text x="400" y="340" dominant-baseline="middle" text-anchor="middle" font-size="28" font-weight="600" font-family="'Hind Siliguri', sans-serif" fill="#4b5563">
      ${safeName}
    </text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

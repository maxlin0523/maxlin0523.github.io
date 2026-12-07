'use strict';

// <%= reading_time(post.content) %> -> "約 5 分鐘"
// Counts CJK characters (~400/min) and Latin words (~200/min) separately;
// code blocks count at half weight since readers skim them.

const { stripHTML } = require('hexo-util');

const CJK_PER_MIN = 400;
const WORDS_PER_MIN = 200;

function measure(text) {
  const cjk = (text.match(/[㐀-鿿豈-﫿぀-ヿ]/g) || []).length;
  const words = (text.replace(/[㐀-鿿豈-﫿぀-ヿ]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return cjk / CJK_PER_MIN + words / WORDS_PER_MIN;
}

hexo.extend.helper.register('reading_time', function (html) {
  if (!html) return '';
  const code = [];
  const prose = html.replace(/<pre[\s\S]*?<\/pre>/gi, m => { code.push(m); return ' '; });
  const minutes = measure(stripHTML(prose)) + measure(stripHTML(code.join(' '))) / 2;
  return '約 ' + Math.max(1, Math.round(minutes)) + ' 分鐘';
});

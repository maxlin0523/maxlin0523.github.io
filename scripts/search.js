'use strict';

// Writes /search.json for the in-page search box (themes/beantech/layout/_partial/search.ejs).

const { stripHTML } = require('hexo-util');

hexo.extend.generator.register('search_index', function (locals) {
  const root = hexo.config.root || '/';
  const posts = locals.posts.sort('-date').filter(post => post.published !== false).map(post => ({
    title: post.title || '',
    url: root + post.path,
    date: post.date.format('YYYY-MM-DD'),
    tags: post.tags.map(tag => tag.name),
    travel: post.categories.some(cat => cat.name === '旅遊'),
    text: stripHTML(post.content || '').replace(/\s+/g, ' ').trim()
  }));
  return { path: 'search.json', data: JSON.stringify(posts) };
});

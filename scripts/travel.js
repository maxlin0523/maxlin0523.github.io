'use strict';

// Keep travel posts off the home page and list them on their own page at /travel/.
// A post is a travel post when its front matter has `categories: 旅遊`.
// Create one with: hexo new travel "標題"

const pagination = require('hexo-pagination');

const TRAVEL_CATEGORY = '旅遊';
const TRAVEL_DIR = 'travel';

function isTravel(post) {
  return post.categories.some(cat => cat.name === TRAVEL_CATEGORY);
}

function sortedPosts(locals) {
  const order = hexo.config.index_generator?.order_by || '-date';
  return locals.posts.sort(order);
}

function paginate(base, posts, data) {
  // hexo-pagination makes no page for an empty list; still render page 1.
  if (!posts.length) {
    const path = base ? base.replace(/\/?$/, '/') : '';
    return [{
      path,
      layout: ['index', 'archive'],
      data: Object.assign({
        base: path, total: 1, current: 1, current_url: path, posts,
        prev: 0, prev_link: '', next: 0, next_link: ''
      }, data)
    }];
  }
  return pagination(base, posts, {
    perPage: hexo.config.per_page,
    layout: ['index', 'archive'],
    format: hexo.config.pagination_dir + '/%d/',
    data
  });
}

// Replaces hexo-generator-index's `index` generator.
hexo.extend.generator.register('index', function (locals) {
  const posts = sortedPosts(locals).filter(post => !isTravel(post));
  return paginate(hexo.config.index_generator?.path || '', posts, { __index: true });
});

hexo.extend.generator.register('travel', function (locals) {
  const posts = sortedPosts(locals).filter(isTravel);
  return paginate(TRAVEL_DIR, posts, {
    __travel: true,
    title: 'Travel',
    description: '旅遊紀錄',
    // Photo: Otaru Canal by KWON YOUN (@youn98), Unsplash License - https://unsplash.com/photos/bYKPRMvp0HQ
    'header-img': 'img/header-bg.jpg'
  });
});

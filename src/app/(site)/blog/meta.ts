import type { PostCategory } from '@/lib/validation/post'

// Titles and descriptions of the blog list pages (search results and link previews).
export const BLOG_META = {
  title: 'Новини та поради про страхування | Strahovka.lviv',
  description:
    "Новини страхування в Україні та поради, як обрати поліс для авто, майна чи здоров'я. Страхове агентство Strahovka.lviv, Львів.",
}

export const CATEGORY_META: Record<PostCategory, { title: string; description: string }> = {
  news: {
    title: 'Новини страхування | Strahovka.lviv',
    description:
      'Новини страхування в Україні: що змінюється для власників полісів. Страхове агентство Strahovka.lviv, Львів.',
  },
  tips: {
    title: 'Поради зі страхування | Strahovka.lviv',
    description:
      "Поради зі страхування авто, майна й здоров'я: як обрати поліс і що робити у страховому випадку. Страхове агентство Strahovka.lviv, Львів.",
  },
}

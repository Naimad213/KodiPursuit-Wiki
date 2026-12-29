import type {PrismTheme} from 'prism-react-renderer';

const theme = (c: Record<'bg' | 'text' | 'comment' | 'keyword' | 'type' | 'value' | 'punctuation', string>): PrismTheme => ({
  plain: {color: c.text, backgroundColor: c.bg},
  styles: [
    {types: ['comment', 'prolog'], style: {color: c.comment}},
    {types: ['keyword', 'boolean', 'annotation'], style: {color: c.keyword}},
    {types: ['class-name', 'function-variable', 'builtin'], style: {color: c.type}},
    {types: ['string', 'number', 'char'], style: {color: c.value}},
    {types: ['punctuation', 'operator'], style: {color: c.punctuation}},
  ],
});

export const kodiDark = theme({bg: '#0c0609', text: '#f3e9ef', comment: '#a98fa0', keyword: '#ff8cc7', type: '#ffc4e1', value: '#ffe3b8', punctuation: '#cdb6c4'});
export const kodiLight = theme({bg: '#fdf4f9', text: '#2a1521', comment: '#75606c', keyword: '#a3216c', type: '#6a1c4a', value: '#8a4b00', punctuation: '#5c4452'});

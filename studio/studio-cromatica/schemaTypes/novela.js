import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'novela',
  title: 'Novela',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'string',
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: 'genre',
      title: 'Gênero',
      type: 'string',
      options: {
        list: ['Drama', 'Romance', 'Suspense', 'Comédia', 'Família', 'Aventura', 'Outro'],
      },
    }),
    defineField({
      name: 'episodes',
      title: 'Número de episódios',
      type: 'number',
      validation: (Rule) => Rule.integer().min(1).max(999),
    }),
    defineField({
      name: 'status',
      title: 'Situação',
      type: 'string',
      options: {list: ['Em breve', 'Em produção', 'Concluída']},
      initialValue: 'Em produção',
    }),
    defineField({
      name: 'synopsis',
      title: 'Sinopse',
      type: 'text',
      rows: 6,
      description: 'Até 600 caracteres. Aparece no card quando a pessoa clica em "Ver sinopse".',
      validation: (Rule) => Rule.max(600),
    }),
    defineField({
      name: 'cover',
      title: 'Capa (opcional)',
      type: 'image',
      description:
        'Imagem vertical, formato de celular (proporção 9:16, ex.: 1080 × 1920). O site coloca uma camada escura leve por cima para destacar o texto. Use o ponto de foco (hotspot) para escolher a parte da imagem que não pode ser cortada. Sem capa, aparece um fundo padrão.',
      options: {hotspot: true},
    }),
    defineField({
      name: 'watchUrl',
      title: 'Link dos episódios (opcional)',
      type: 'url',
      description:
        'Link onde estão os episódios da novela (playlist, canal ou página). O botão "Assistir" do card abre este link em uma nova aba.',
      validation: (Rule) => Rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'order',
      title: 'Ordem de exibição',
      type: 'number',
      description: 'Número menor aparece primeiro.',
      initialValue: 10,
    }),
    defineField({
      name: 'published',
      title: 'Publicado',
      type: 'boolean',
      description: 'Desmarque para esconder a novela do site.',
      initialValue: false,
    }),
  ],
  orderings: [
    {title: 'Ordem de exibição', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', genre: 'genre', status: 'status', media: 'cover'},
    prepare: ({title, genre, status, media}) => ({
      title,
      subtitle: [genre, status].filter(Boolean).join(' · '),
      media,
    }),
  },
})

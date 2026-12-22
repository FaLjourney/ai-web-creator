# Sanity schema: article

Create a Sanity project (sanity.io/manage), then add this document type to
the Studio schema. The app reads published `article` documents only.

```ts
export const article = {
	name: 'article',
	title: 'Artikel',
	type: 'document',
	fields: [
		{ name: 'title', title: 'Judul', type: 'string', validation: (r) => r.required() },
		{
			name: 'slug',
			title: 'Slug',
			type: 'slug',
			options: { source: 'title' },
			validation: (r) => r.required()
		},
		{ name: 'excerpt', title: 'Ringkasan', type: 'text', rows: 2 },
		{ name: 'body', title: 'Isi', type: 'text', rows: 12 },
		{ name: 'publishedAt', title: 'Terbit', type: 'datetime' }
	]
};
```

Put the public project id in `.env` as `PUBLIC_SANITY_PROJECT_ID` and the
dataset as `PUBLIC_SANITY_DATASET`. Write tokens never enter this app;
editing happens in Sanity Studio.

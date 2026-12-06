interface JsonLdProps {
  url: string
  lang: string
  description: string
  faqs: { q: string; a: string }[]
}

export function JsonLd({ url, lang, description, faqs }: JsonLdProps) {
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Oolong STDF to CSV Converter',
      url,
      inLanguage: lang,
      description,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any (web browser)',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      codeRepository: 'https://github.com/WillSchiller/oolong.xyz',
      license: 'https://opensource.org/licenses/MIT',
      publisher: { '@type': 'Organization', name: 'DeFi Data Ltd' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: lang,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ]
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

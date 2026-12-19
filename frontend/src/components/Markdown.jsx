import ReactMarkdown from 'react-markdown'

const isExternal = (href = '') => /^https?:\/\//i.test(href)

export default function Markdown({ children, variant, className = '' }) {
  return (
    <div className={`md ${variant === 'chips' ? 'md-chips' : ''} ${className}`}>
      <ReactMarkdown
        components={{
          a: ({ href, children: c }) =>
            isExternal(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">{c}<span className="sr-only"> (buka di tab baru)</span></a>
            ) : (
              <a href={href}>{c}</a>
            ),
          img: ({ src, alt }) => <img src={src} alt={alt ?? ''} loading="lazy" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}

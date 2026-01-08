import { useEffect, useState } from 'react'
import { useSafeMode } from '../lib/useSafeMode'
import { apiFetch } from '../lib/api'

export function ResourcesPage() {
  const { text } = useSafeMode()
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch('/resources')
        setResources(data.resources || [])
      } catch (err) {
        setError(err.message || 'Failed to load resources')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const typeIcons = {
    hotline: '📞',
    counseling: '💬',
    shelter: '🏠',
    legal: '⚖️',
    medical: '🏥',
    other: '📋',
  }

  return (
    <section className="mt-10">
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{text.resources}</h2>
            <p className="mt-1 text-sm text-white/70">Support and assistance available 24/7</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 text-center text-sm text-white/70">Loading resources...</div>
        ) : resources.length === 0 ? (
          <div className="mt-8 text-center text-sm text-white/70">No resources available</div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {resources.map((resource) => {
              const contact = resource.contact_info || {}
              return (
                <div key={resource.id} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">{typeIcons[resource.resource_type] || '📋'}</div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-white">{resource.title}</div>
                      {resource.description && (
                        <div className="mt-1 text-xs text-white/60">{resource.description}</div>
                      )}
                      <div className="mt-3 space-y-1">
                        {contact.phone && (
                          <a
                            href={`tel:${contact.phone}`}
                            className="block text-xs text-blue-400 hover:underline"
                          >
                            📞 {contact.phone}
                          </a>
                        )}
                        {contact.website && (
                          <a
                            href={contact.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-xs text-blue-400 hover:underline"
                          >
                            🌐 Visit website
                          </a>
                        )}
                        {contact.hours && (
                          <div className="text-xs text-white/60">Hours: {contact.hours}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

import { ListOrdered, Loader2, Save } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { toFrenchError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'

/**
 * Composition du BRVM 30, révisée chaque trimestre par la BRVM (avis publié
 * sur brvm.org). Le BRVM Prestige est mis à jour automatiquement chaque soir.
 */
export function IndexMembersEditor() {
  const [text, setText] = useState('')
  const [known, setKnown] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    if (!supabase) return
    void Promise.all([
      supabase.from('listed_companies').select('symbol'),
      supabase.from('index_members').select('symbol').eq('index_code', 'brvm30').order('symbol'),
    ]).then(([companies, members]) => {
      setKnown(new Set((companies.data ?? []).map((row) => row.symbol)))
      setText((members.data ?? []).map((row) => row.symbol).join(' '))
    })
  }, [])

  const symbols = [
    ...new Set(
      text
        .toUpperCase()
        .split(/[^A-Z0-9]+/)
        .filter(Boolean),
    ),
  ]
  const unknown = symbols.filter((symbol) => !known.has(symbol))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setMessage(null)
    if (unknown.length) {
      setMessage({ type: 'error', text: `Symboles inconnus : ${unknown.join(', ')}.` })
      return
    }
    setBusy(true)
    try {
      const removed = await supabase.from('index_members').delete().eq('index_code', 'brvm30')
      if (removed.error) throw removed.error
      if (symbols.length) {
        const added = await supabase
          .from('index_members')
          .insert(symbols.map((symbol) => ({ index_code: 'brvm30', symbol, source: 'manuel' })))
        if (added.error) throw added.error
      }
      setMessage({ type: 'success', text: `Composition du BRVM 30 enregistrée (${symbols.length} valeurs).` })
    } catch (error) {
      setMessage({ type: 'error', text: toFrenchError(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-lg border border-mist bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
        <ListOrdered className="h-5 w-5 text-gold-deep" aria-hidden="true" />
        Composition du BRVM 30
      </h2>
      <p className="mt-1 text-sm leading-6 text-graphite">
        Collez les 30 symboles de l’avis trimestriel de la BRVM (séparés par des espaces, virgules ou retours
        à la ligne). Le BRVM Prestige et le BRVM Composite sont mis à jour automatiquement.
      </p>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          className="focus-ring w-full rounded-md border border-mist px-3 py-2 font-mono text-sm text-ink"
          placeholder="BOAB BOABF BOAC …"
          aria-label="Symboles du BRVM 30"
        />
        <p
          className={[
            'text-sm',
            symbols.length === 30 && !unknown.length ? 'text-graphite' : 'text-red-700',
          ].join(' ')}
        >
          {symbols.length} valeur{symbols.length > 1 ? 's' : ''}
          {symbols.length !== 30 ? ' (l’indice en compte 30)' : ''}
          {unknown.length ? ` · inconnues : ${unknown.join(', ')}` : ''}
        </p>
        <div>
          <button
            type="submit"
            disabled={busy}
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Enregistrer
          </button>
        </div>
        {message ? (
          <p
            role={message.type === 'error' ? 'alert' : 'status'}
            className={[
              'rounded-md p-3 text-sm',
              message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-gold/10 text-ink',
            ].join(' ')}
          >
            {message.text}
          </p>
        ) : null}
      </form>
    </section>
  )
}

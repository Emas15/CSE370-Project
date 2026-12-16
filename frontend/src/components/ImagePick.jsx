// ImagePick.jsx — photo choose kore upload (feature na)

import { useState } from 'react'
import { mediaUrl, uploadImage } from '../api'

export default function ImagePick({ label, value, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pick(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      // file server e jay, path ta form e bose
      const url = await uploadImage(file)
      onChange(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <p className="mb-1 text-sm font-medium text-muted">{label}</p>
      <label className="flex cursor-pointer items-center gap-3">
        <span className="rounded-xl border border-line bg-mist px-3 py-2 text-sm font-semibold text-muted">
          {busy ? 'Uploading…' : 'Choose image'}
        </span>
        <input className="hidden" type="file" accept="image/*" onChange={pick} />
        {value && (
          <img src={mediaUrl(value)} alt="" className="h-14 w-20 rounded-lg object-cover" />
        )}
      </label>
      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
    </div>
  )
}
